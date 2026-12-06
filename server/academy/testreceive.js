'use strict';
// Testnet "test de réception": the application sends a small amount of Test-Pi to a Pioneer (A2U). TESTNET ONLY.
// Safety: the wallet seed is read ONLY from the server variable WALLET_PRIVATE_SEED, never logged, returned or stored.
// The passphrase and Horizon address are fixed to Pi Testnet in code: there is no path to Mainnet.
const PASSPHRASE = 'Pi Testnet';
const HORIZON = 'https://api.testnet.minepi.com';
const AMOUNT_CAP = 1;
const DAY_MS = 86400_000;

// Real sender (stellar-sdk). Throws errors carrying only a short code: 'wallet_empty' | 'send_failed'. Never the message, xdr or seed.
function createStellarSender(seed) {
  return async ({ to, amount, memo }) => {
    try {
      const { Horizon, Keypair, TransactionBuilder, Operation, Asset, Memo } = require('@stellar/stellar-sdk');
      const server = new Horizon.Server(HORIZON);
      const kp = Keypair.fromSecret(seed);
      const account = await server.loadAccount(kp.publicKey());
      const fee = await server.fetchBaseFee();
      const tx = new TransactionBuilder(account, { fee: String(fee), networkPassphrase: PASSPHRASE, timebounds: await server.fetchTimebounds(180) })
        .addOperation(Operation.payment({ destination: to, asset: Asset.native(), amount: Number(amount).toFixed(7) }))
        .addMemo(Memo.text(String(memo).slice(0, 28)))
        .build();
      tx.sign(kp);
      const r = await server.submitTransaction(tx);
      return r.hash || r.id;
    } catch (e) {
      const st = e && e.response && e.response.status;
      const codes = e && e.response && e.response.data && e.response.data.extras && e.response.data.extras.result_codes;
      const under = codes && JSON.stringify(codes).includes('underfunded');
      const err = new Error('send_failed'); err.code = (st === 404 || under) ? 'wallet_empty' : 'send_failed';
      throw err;
    }
  };
}

function mountTestReceive({ app, q, db, requireAuth, writeLimiter, ah, HttpError, isAdmin, pi, env = process.env, sender }) {
  const P = '/api/test';
  const enabled = env.TEST_RECEIVE_ENABLED === '1' && !!env.PI_API_KEY && !!env.WALLET_PRIVATE_SEED;
  const MAX = Math.max(1, parseInt(env.TEST_RECEIVE_MAX, 10) || 5);
  const rawAmt = Number(env.TEST_RECEIVE_AMOUNT);
  const AMOUNT = Math.min(AMOUNT_CAP, rawAmt > 0 ? rawAmt : 0.1); // decided by the server, capped at 1 whatever the variable says
  const send = sender || (enabled ? createStellarSender(env.WALLET_PRIVATE_SEED) : null);
  const requireAdmin = (req, _res, next) => (isAdmin(req.user) ? next() : next(new HttpError(403, 'forbidden')));
  // Log lines: step, status and Pi error code only.
  const log = (step, status, code) => console.log(`test-receive ${step} ${status} ${code || '-'}`);

  // ---- locks: this service runs one instance, so an in-process queue serialises the critical sections.
  const chain = (box) => (fn) => { const run = box.p.then(fn, fn); box.p = run.catch(() => {}); return run; };
  const reserveBox = { p: Promise.resolve() }; const a2uBox = { p: Promise.resolve() };
  const withReserve = chain(reserveBox); const withA2U = chain(a2uBox);
  // Reservation in ONE database transaction with an advisory lock when the driver offers a dedicated connection (pg Pool).
  async function tx(fn) {
    if (typeof db.connect !== 'function') return fn(q);
    const c = await db.connect();
    try { await c.query('begin'); const r = await fn((t, p) => c.query(t, p)); await c.query('commit'); return r; }
    catch (e) { try { await c.query('rollback'); } catch { /* ignore */ } throw e; }
    finally { c.release(); }
  }

  const isClosed = async () => !!((await q('select closed from test_receive_settings where id = 1')).rows[0] || {}).closed;
  const taken = async (qq = q) => (await qq("select count(*)::int as n from test_receive where status <> 'failed'")).rows[0].n;

  // ---- Pi helpers
  const piFail = (e) => { const code = e && (e.code || e.status); return code; };
  async function createPiPayment(user, rowId) {
    const memo = 'Test de reception Testnet';
    const meta = { kind: 'test-receive', rid: rowId };
    try { const p = await pi.createA2U({ payment: { amount: AMOUNT, memo, metadata: meta, uid: user.pi_uid } }); log('create', 'ok', '-'); return p; }
    catch (e) {
      log('create', 'error', piFail(e));
      if (e && e.code === 'user_not_found') throw e;
      if (e && e.status && e.status >= 500) throw e;
      try { const p = await pi.createA2U({ amount: AMOUNT, memo, metadata: meta, uid: user.pi_uid }); log('create-flat', 'ok', '-'); return p; }
      catch (e2) { log('create-flat', 'error', piFail(e2)); throw e2; }
    }
  }
  async function finishAtPi(identifier, txid) {
    try { await pi.complete(identifier, txid); log('complete', 'ok', '-'); return true; }
    catch (e) {
      log('complete', 'error', piFail(e));
      try { await pi.complete(identifier, txid); log('complete-retry', 'ok', '-'); return true; }
      catch (e2) { log('complete-retry', 'error', piFail(e2)); return false; }
    }
  }
  const cancelAtPi = async (identifier) => { if (!identifier) return; try { await pi.cancel(identifier); log('cancel', 'ok', '-'); } catch (e) { log('cancel', 'error', piFail(e)); } };
  const setRow = (id, set, vals) => q(`update test_receive set ${set}, updated_at = now() where id = $1`, [id, ...vals]);
  const fail = async (id, code) => { await q("update test_receive set status = 'failed', last_error = $2, updated_at = now() where id = $1", [id, String(code || 'failed').slice(0, 40)]); };
  const notice = (userId, kind) => q('insert into test_receive_notices (user_id, kind) values ($1,$2) on conflict do nothing', [userId, kind]);

  // ---- the A2U sequence for one reserved row (called under the global "one A2U at a time" lock)
  async function sequence(row, user) {
    let identifier = row.pi_payment_id; let to = row.to_address;
    if (!identifier) {
      let p;
      try { p = await createPiPayment(user, row.id); }
      catch (e) { await fail(row.id, e && e.code === 'user_not_found' ? 'user_not_found' : 'pi_unavailable'); throw new HttpError(e && e.code === 'user_not_found' ? 409 : 502, e && e.code === 'user_not_found' ? 'user_not_found' : 'pi_unavailable'); }
      identifier = p && p.identifier;
      if (!identifier) { await fail(row.id, 'pi_unavailable'); throw new HttpError(502, 'pi_unavailable'); }
      if (p.network !== PASSPHRASE) { // never send when Pi does not say Testnet
        await cancelAtPi(identifier); await fail(row.id, 'network_mismatch'); log('network', 'refused', '-'); throw new HttpError(409, 'network_mismatch');
      }
      to = p.to_address || (p.transaction && p.transaction.to_address) || to;
      if (!to) { await cancelAtPi(identifier); await fail(row.id, 'no_destination'); throw new HttpError(502, 'pi_unavailable'); }
      await q("update test_receive set status = 'created', pi_payment_id = $2, to_address = $3, updated_at = now() where id = $1", [row.id, identifier, to]);
    }
    let txid = row.txid;
    if (!txid) {
      try { txid = await send({ to, amount: Number(row.amount), memo: identifier }); log('send', 'ok', '-'); }
      catch (e) {
        const code = (e && e.code) === 'wallet_empty' ? 'wallet_empty' : 'send_failed';
        log('send', 'error', code);
        await cancelAtPi(identifier); await fail(row.id, code);
        throw new HttpError(code === 'wallet_empty' ? 503 : 502, code);
      }
      await q("update test_receive set status = 'submitted', txid = $2, updated_at = now() where id = $1", [row.id, txid]);
    }
    if (await finishAtPi(identifier, txid)) {
      await q("update test_receive set status = 'completed', completed_at = now(), updated_at = now() where id = $1", [row.id]);
      await notice(user.id, 'received');
      return 'completed';
    }
    return 'submitted'; // sent, not finalised yet: the recovery will finish it
  }

  // ---- recovery: rows left in 'reserved' / 'created' / 'submitted' (less than 24 h old). Never creates a second payment for an account.
  let recovering = false;
  async function recover() {
    if (!enabled || recovering) return; recovering = true;
    try {
      const rows = (await q(`select r.*, u.pi_uid, u.id as uid from test_receive r join users u on u.id = r.user_id
        where r.status in ('reserved','created','submitted') and r.updated_at > now() - interval '24 hours' order by r.created_at limit 10`)).rows;
      for (const r of rows) {
        await withA2U(async () => {
          const fresh = (await q('select * from test_receive where id = $1', [r.id])).rows[0];
          if (!fresh || !['reserved', 'created', 'submitted'].includes(fresh.status)) return;
          try {
            if (fresh.status === 'reserved' && !fresh.pi_payment_id) {
              // the process may have stopped right after Pi created the payment: look in Pi's incomplete server payments first
              const inc = await pi.incompleteServer().catch(() => null);
              const list = (inc && (inc.incomplete_server_payments || inc)) || [];
              const hit = Array.isArray(list) ? list.find((x) => x && x.metadata && x.metadata.rid === fresh.id) : null;
              if (hit && hit.identifier && hit.network === PASSPHRASE && (hit.to_address || fresh.to_address)) {
                await q("update test_receive set status = 'created', pi_payment_id = $2, to_address = $3, updated_at = now() where id = $1", [fresh.id, hit.identifier, hit.to_address || fresh.to_address]);
                fresh.pi_payment_id = hit.identifier; fresh.to_address = hit.to_address || fresh.to_address; fresh.status = 'created';
              } else if (Date.now() - new Date(fresh.created_at).getTime() > 10 * 60_000) { await fail(fresh.id, 'abandoned'); return; }
              else return;
            }
            await sequence(fresh, { id: r.uid, pi_uid: r.pi_uid });
          } catch (e) { log('recover', 'error', (e && (e.code || e.status || e.message)) || 'x'); }
        });
      }
    } catch { /* retried on the next status read */ } finally { recovering = false; }
  }
  if (enabled) setTimeout(() => recover().catch(() => {}), 3000).unref();

  const stateOf = async (userId) => {
    const mine = (await q('select status, amount, txid, last_error, completed_at from test_receive where user_id = $1 order by created_at desc limit 1', [userId])).rows[0];
    if (mine && mine.status !== 'failed') return { state: mine.status === 'completed' ? 'received' : 'pending', amount: Number(mine.amount), txid: mine.txid || null };
    const closed = await isClosed();
    if (closed) return { state: 'closed' };
    if ((await taken()) >= MAX) return { state: 'full' };
    return { state: 'available', amount: AMOUNT, last_error: mine ? mine.last_error : null };
  };

  app.get(`${P}/receive`, requireAuth, ah(async (req, res) => {
    if (!enabled) return res.json({ enabled: false, state: 'disabled' });
    await recover();
    const st = await stateOf(req.user.id);
    // one-time in-app notices (invite on the first look while a place is open; "received" once after a completed send)
    let note = null;
    if (st.state === 'available') { if ((await notice(req.user.id, 'invite')).rowCount) note = 'invite'; }
    if (st.state === 'received') { // shown once: 'received_seen' is written the first time the learner looks after the send
      const has = (await q("select 1 from test_receive_notices where user_id = $1 and kind = 'received'", [req.user.id])).rows.length;
      if (has && (await notice(req.user.id, 'received_seen')).rowCount) note = 'received';
    }
    res.json({ enabled: true, ...st, max: MAX, notice: note });
  }));

  app.post(`${P}/receive`, requireAuth, writeLimiter, ah(async (req, res) => {
    if (!enabled) throw new HttpError(404, 'not_found');
    // 1. uid comes from the database (the signed-in account), never from the browser
    const user = (await q('select id, pi_uid, username from users where id = $1', [req.user.id])).rows[0];
    if (!user) throw new HttpError(401, 'unauthorized');
    // 2. reservation: one transaction, advisory lock
    const row = await withReserve(() => tx(async (qq) => {
      await qq('select pg_advisory_xact_lock(7101)');
      if (((await qq('select closed from test_receive_settings where id = 1')).rows[0] || {}).closed) throw new HttpError(409, 'closed');
      if ((await qq("select 1 from test_receive where user_id = $1 and status <> 'failed'", [user.id])).rows.length) throw new HttpError(409, 'already');
      if ((await taken(qq)) >= MAX) throw new HttpError(409, 'full');
      return (await qq("insert into test_receive (user_id, amount) values ($1,$2) returning *", [user.id, AMOUNT])).rows[0];
    }));
    // 3-8. one A2U at a time
    const status = await withA2U(() => sequence(row, user));
    res.json({ ok: true, status, amount: AMOUNT });
  }));

  // ---- owner
  app.get(`${P}/admin/receive`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const rows = (await q(`select r.created_at, r.amount, r.status, r.txid, r.last_error, u.username from test_receive r join users u on u.id = r.user_id order by r.created_at`)).rows;
    const s = (await q('select closed, closed_at, closed_by from test_receive_settings where id = 1')).rows[0] || {};
    res.json({ enabled, max: MAX, amount: AMOUNT, closed: !!s.closed, closed_at: s.closed_at || null, closed_by: s.closed_by || null, rows });
  }));
  app.post(`${P}/admin/receive/close`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    await q("update test_receive_settings set closed = true, closed_at = now(), closed_by = $1 where id = 1 and closed = false", [req.user.username]);
    res.json({ ok: true });
  }));

  return { enabled, recover };
}
module.exports = { mountTestReceive, createStellarSender, PASSPHRASE, HORIZON };
