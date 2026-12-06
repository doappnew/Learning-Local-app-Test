'use strict';
// "Test de réception" (A2U, Testnet). Fake Pi, fake Horizon sender: no real network call.
const assert = require('node:assert/strict');
const { makeEnv } = require('./helpers');
const SEED = 'SFAKESEEDFORTESTSONLYDONOTLEAK1234567890ABCDEFGHIJKLMN';

async function boot({ network = 'testnet', envVars = {}, users = 6, sender } = {}) {
  const names = {}; for (let i = 1; i <= users; i++) names['u' + i] = 'User' + i; names.admin = 'ADONASGO';
  const sent = []; let live = 0; let maxLive = 0;
  const fakeSender = sender || (async (a) => { live++; maxLive = Math.max(maxLive, live); await new Promise((r) => setTimeout(r, 15)); live--; sent.push(a); return 'TX' + sent.length + 'abcdef0123456789'; });
  const env = await makeEnv({ users: names, network, extra: { env: { TEST_RECEIVE_ENABLED: '1', PI_API_KEY: 'pikey', WALLET_PRIVATE_SEED: SEED, TEST_RECEIVE_AMOUNT: '5', ...envVars }, a2uSender: fakeSender } });
  const state = { creates: [], cancels: [], completes: [], n: 0, network: 'Pi Testnet', createErr: null, failFirstNested: false, completeFail: 0, incomplete: [] };
  env.pi.createA2U = async (body) => {
    state.creates.push(body);
    if (state.createErr) { const e = new Error('pi_api_error'); e.status = state.createErr.status; e.code = state.createErr.code; throw e; }
    if (state.failFirstNested && body.payment) { const e = new Error('pi_api_error'); e.status = 400; throw e; }
    const b = body.payment || body; state.n++;
    return { identifier: 'a2u-' + state.n, network: state.network, to_address: 'GDEST' + state.n, amount: b.amount, memo: b.memo };
  };
  env.pi.cancel = async (id) => { state.cancels.push(id); };
  env.pi.complete = async (id, txid) => { if (state.completeFail > 0) { state.completeFail--; const e = new Error('pi_api_error'); e.status = 500; throw e; } state.completes.push([id, txid]); };
  env.pi.incompleteServer = async () => ({ incomplete_server_payments: state.incomplete });
  const server = env.app.listen(0); const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token } = {}) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let data = null; try { data = await res.json(); } catch { /* none */ }
    return { status: res.status, data };
  };
  const toks = {}; for (const k of Object.keys(names)) toks[k] = (await call('POST', '/api/auth', { body: { accessToken: `tok-${k}-0123456789` } })).data.token;
  const sql = async (t, p) => (await env.pg.query(t, p)).rows;
  return { env, server, call, toks, sql, sent, state, stats: () => maxLive };
}

async function main() {
  let n = 0; const t = async (name, fn) => { await fn(); n += 1; console.log('ok -', name); };
  const logs = []; const oLog = console.log; const oErr = console.error;
  console.log = (...a) => { logs.push(a.join(' ')); }; console.error = (...a) => { logs.push(a.join(' ')); };
  const done = () => { console.log = oLog; console.error = oErr; };
  const T = await boot({ envVars: { TEST_RECEIVE_MAX: '5' } });
  const { call, toks, sql, sent, state } = T;
  const take = (u) => call('POST', '/api/test/receive', { token: toks[u] });
  try {
    await t('happy path: amount capped at 1, server decides, uid from the database, memo = Pi identifier, completed', async () => {
      assert.equal((await call('GET', '/api/test/receive')).status, 401);
      const g = (await call('GET', '/api/test/receive', { token: toks.u1 })).data;
      assert.equal(g.state, 'available'); assert.equal(g.amount, 1, 'TEST_RECEIVE_AMOUNT=5 is capped at 1'); assert.equal(g.notice, 'invite');
      assert.equal((await call('GET', '/api/test/receive', { token: toks.u1 })).data.notice, null, 'the invitation shows once');
      const r = await call('POST', '/api/test/receive', { token: toks.u1, body: { amount: 999, uid: 'uid-someone-else' } });
      assert.equal(r.status, 200, JSON.stringify(r.data)); assert.equal(r.data.status, 'completed');
      assert.equal(state.creates.length, 1);
      const b = state.creates[0].payment; assert.equal(b.amount, 1); assert.equal(b.uid, 'uid-u1', 'uid comes from the account, not from the request');
      assert.equal(sent.length, 1); assert.equal(sent[0].to, 'GDEST1'); assert.equal(sent[0].amount, 1); assert.equal(sent[0].memo, 'a2u-1');
      assert.deepEqual(state.completes, [['a2u-1', 'TX1abcdef0123456789']]);
      const row = (await sql("select * from test_receive"))[0]; assert.equal(row.status, 'completed'); assert.equal(row.txid, 'TX1abcdef0123456789'); assert.ok(row.completed_at);
      const g2 = (await call('GET', '/api/test/receive', { token: toks.u1 })).data; assert.equal(g2.state, 'received'); assert.equal(g2.notice, 'received'); assert.equal((await call('GET', '/api/test/receive', { token: toks.u1 })).data.notice, null, 'shown once');
    });

    await t('one send per account', async () => {
      const r = await take('u1'); assert.equal(r.status, 409); assert.equal(r.data.error, 'already');
      assert.equal(sent.length, 1);
    });

    await t('the 6th account is refused (5 places in total)', async () => {
      for (const u of ['u2', 'u3', 'u4', 'u5']) assert.equal((await take(u)).status, 200, u);
      const r = await take('u6'); assert.equal(r.status, 409); assert.equal(r.data.error, 'full');
      assert.equal((await call('GET', '/api/test/receive', { token: toks.u6 })).data.state, 'full');
      assert.equal(sent.length, 5);
    });

    await t('only one A2U at a time', async () => assert.equal(T.stats(), 1));

    await t('the owner list shows pioneers; closing hides the button and keeps date and author', async () => {
      assert.equal((await call('GET', '/api/test/admin/receive', { token: toks.u1 })).status, 403);
      assert.equal((await call('POST', '/api/test/admin/receive/close', { token: toks.u1 })).status, 403);
      const a = (await call('GET', '/api/test/admin/receive', { token: toks.admin })).data;
      assert.equal(a.rows.length, 5); assert.ok(a.rows.every((x) => x.username && x.status === 'completed' && x.txid));
      assert.equal((await call('POST', '/api/test/admin/receive/close', { token: toks.admin })).status, 200);
      const a2 = (await call('GET', '/api/test/admin/receive', { token: toks.admin })).data; assert.equal(a2.closed, true); assert.equal(a2.closed_by, 'ADONASGO'); assert.ok(a2.closed_at);
      assert.equal((await call('GET', '/api/test/receive', { token: toks.u6 })).data.state, 'closed');
      assert.equal((await take('u6')).data.error, 'closed');
    });

    await t('the wallet seed appears in no response, log or error', async () => {
      const all = JSON.stringify((await call('GET', '/api/test/admin/receive', { token: toks.admin })).data) + JSON.stringify((await call('GET', '/api/health')).data) + logs.join('\n');
      assert.equal(all.includes(SEED), false); assert.equal(/SFAKESEED/.test(all), false);
      assert.ok(logs.some((l) => /^test-receive create ok -$/.test(l)));
      assert.ok(logs.filter((l) => l.startsWith('test-receive ')).every((l) => /^test-receive [a-z-]+ \S+ \S+$/.test(l)));
    });
    T.server.close();

    // ---------------- failures
    const S = await boot({ envVars: { TEST_RECEIVE_MAX: '1' }, sender: async () => { const e = new Error('x'); e.code = 'send_failed'; throw e; } });
    await t('send fails: Pi payment cancelled, row failed, the place is free again', async () => {
      const r = await S.call('POST', '/api/test/receive', { token: S.toks.u1 });
      assert.equal(r.status, 502); assert.equal(r.data.error, 'send_failed');
      assert.deepEqual(S.state.cancels, ['a2u-1']);
      const row = (await S.sql('select status, last_error from test_receive'))[0]; assert.equal(row.status, 'failed'); assert.equal(row.last_error, 'send_failed');
      assert.equal((await S.call('GET', '/api/test/receive', { token: S.toks.u2 })).data.state, 'available', 'place freed');
      assert.equal((await S.call('GET', '/api/test/receive', { token: S.toks.u1 })).data.state, 'available', 'the same account may try again');
    });
    S.server.close();
    const W = await boot({ sender: async () => { const e = new Error('x'); e.code = 'wallet_empty'; throw e; } });
    await t('empty or unactivated app wallet: clear code, nothing leaked', async () => {
      const r = await W.call('POST', '/api/test/receive', { token: W.toks.u1 });
      assert.equal(r.status, 503); assert.equal(r.data.error, 'wallet_empty'); assert.equal(JSON.stringify(r.data).includes('SFAKE'), false);
      assert.equal(W.state.cancels.length, 1);
    });
    W.server.close();

    const N = await boot();
    await t('Pi payment not on Pi Testnet: cancelled, nothing sent, row failed', async () => {
      N.state.network = 'Pi Network';
      const r = await N.call('POST', '/api/test/receive', { token: N.toks.u1 });
      assert.equal(r.status, 409); assert.equal(r.data.error, 'network_mismatch');
      assert.equal(N.sent.length, 0); assert.deepEqual(N.state.cancels, ['a2u-1']);
      assert.equal((await N.sql('select status from test_receive'))[0].status, 'failed');
    });
    await t('user_not_found from Pi: clear code, place freed', async () => {
      N.state.network = 'Pi Testnet'; N.state.createErr = { status: 404, code: 'user_not_found' };
      const r = await N.call('POST', '/api/test/receive', { token: N.toks.u2 });
      assert.equal(r.status, 409); assert.equal(r.data.error, 'user_not_found'); assert.equal(N.sent.length, 0);
      assert.equal((await N.call('GET', '/api/test/receive', { token: N.toks.u2 })).data.state, 'available');
    });
    await t('missing_scope from Pi: its own code, no flat retry, place freed, nothing sent', async () => {
      N.state.createErr = { status: 401, code: 'missing_scope' }; const before = N.state.creates.length; const sentBefore = N.sent.length;
      const r = await N.call('POST', '/api/test/receive', { token: N.toks.u3 });
      assert.equal(r.status, 409); assert.equal(r.data.error, 'missing_scope');
      assert.equal(N.state.creates.length - before, 1, 'one attempt only'); assert.ok(N.state.creates[before].payment); assert.equal(N.sent.length, sentBefore);
      assert.equal((await N.sql("select status, last_error from test_receive where user_id = (select id from users where username = 'User3')"))[0].status, 'failed');
      assert.equal((await N.call('GET', '/api/test/receive', { token: N.toks.u3 })).data.state, 'available');
    });
    await t('another Pi error: pi_unavailable, one attempt, and the user can retry at once', async () => {
      N.state.createErr = { status: 400, code: 'bad_request' }; const before = N.state.creates.length;
      const r = await N.call('POST', '/api/test/receive', { token: N.toks.u3 });
      assert.equal(r.status, 502); assert.equal(r.data.error, 'pi_unavailable'); assert.equal(N.state.creates.length - before, 1);
      N.state.createErr = null;
      const ok = await N.call('POST', '/api/test/receive', { token: N.toks.u3 });
      assert.equal(ok.status, 200, JSON.stringify(ok.data));
    });
    await t('sent but complete fails: stays submitted, then the recovery finishes it without a second payment or send', async () => {
      N.state.completeFail = 2; const creates = N.state.creates.length; const sentBefore = N.sent.length;
      const r = await N.call('POST', '/api/test/receive', { token: N.toks.u4 });
      assert.equal(r.status, 200); assert.equal(r.data.status, 'submitted');
      assert.equal((await N.sql("select status from test_receive where user_id = (select id from users where username = 'User4')"))[0].status, 'submitted');
      assert.equal((await N.call('GET', '/api/test/receive', { token: N.toks.u4 })).data.state, 'received', 'recovered on the status read');
      assert.equal(N.state.creates.length - creates, 1); assert.equal(N.sent.length - sentBefore, 1);
    });
    await t('recovery of a row left "created" by a stopped server: sends once, never creates a second payment', async () => {
      const [u5] = await N.sql("select id from users where username = 'User5'");
      await N.sql("insert into test_receive (user_id, amount, status, pi_payment_id, to_address) values ($1, 1, 'created', 'a2u-crash', 'GCRASH')", [u5.id]);
      const creates = N.state.creates.length; const sentBefore = N.sent.length;
      assert.equal((await N.call('GET', '/api/test/receive', { token: N.toks.u5 })).data.state, 'received');
      assert.equal(N.state.creates.length, creates, 'no second payment'); assert.equal(N.sent.length - sentBefore, 1); assert.equal(N.sent[N.sent.length - 1].memo, 'a2u-crash'); assert.equal(N.sent[N.sent.length - 1].to, 'GCRASH');
      // a "reserved" row whose Pi payment exists in Pi's incomplete server payments is picked up, not duplicated
      const [u6] = await N.sql("select id from users where username = 'User6'");
      const [rv] = await N.sql("insert into test_receive (user_id, amount, status) values ($1, 1, 'reserved') returning id", [u6.id]);
      N.state.incomplete = [{ identifier: 'a2u-found', network: 'Pi Testnet', to_address: 'GFOUND', metadata: { kind: 'test-receive', rid: rv.id } }];
      const c2 = N.state.creates.length;
      assert.equal((await N.call('GET', '/api/test/receive', { token: N.toks.u6 })).data.state, 'received');
      assert.equal(N.state.creates.length, c2); assert.equal(N.sent[N.sent.length - 1].memo, 'a2u-found');
      // rows older than 24 h are left alone
      await N.sql("update test_receive set status = 'created', updated_at = now() - interval '25 hours', txid = null where user_id = $1", [u6.id]);
      const s2 = N.sent.length; await N.call('GET', '/api/test/receive', { token: N.toks.u6 }); assert.equal(N.sent.length, s2);
    });
    N.server.close();

    const R = await boot({ envVars: { TEST_RECEIVE_MAX: '1' } });
    await t('two simultaneous requests for the last place: exactly one wins', async () => {
      const [a, b] = await Promise.all([R.call('POST', '/api/test/receive', { token: R.toks.u1 }), R.call('POST', '/api/test/receive', { token: R.toks.u2 })]);
      assert.deepEqual([a.status, b.status].sort(), [200, 409]);
      assert.equal((await R.sql("select count(*)::int as n from test_receive where status <> 'failed'"))[0].n, 1); assert.equal(R.sent.length, 1);
    });
    await t('the same account twice at the same time: one send only', async () => {
      const R2 = await boot();
      const rs = await Promise.all([1, 2, 3].map(() => R2.call('POST', '/api/test/receive', { token: R2.toks.u1 })));
      assert.equal(rs.filter((x) => x.status === 200).length, 1); assert.equal(R2.sent.length, 1); assert.equal(R2.state.creates.length, 1); R2.server.close();
    });
    R.server.close();

    // ---------------- switches
    for (const [label, vars] of [['TEST_RECEIVE_ENABLED', { TEST_RECEIVE_ENABLED: '' }], ['PI_API_KEY', { PI_API_KEY: '' }], ['WALLET_PRIVATE_SEED', { WALLET_PRIVATE_SEED: '' }]]) {
      await t(`disabled when ${label} is missing: no send, health says so`, async () => {
        const D = await boot({ envVars: vars, users: 1 });
        assert.equal((await D.call('GET', '/api/test/receive', { token: D.toks.u1 })).data.enabled, false);
        assert.equal((await D.call('POST', '/api/test/receive', { token: D.toks.u1 })).status, 404);
        assert.equal((await D.call('GET', '/api/health')).data.test_receive, 'désactivé'); assert.equal(D.sent.length, 0); D.server.close();
      });
    }
    await t('enabled with the three variables: health says so, and shows no variable', async () => {
      const E = await boot({ users: 1 }); const h = (await E.call('GET', '/api/health')).data;
      assert.equal(h.test_receive, 'activé'); assert.equal(JSON.stringify(h).includes('SFAKE'), false); E.server.close();
    });
    await t('Mainnet: no route and no field', async () => {
      const M = await boot({ network: 'mainnet', users: 1 });
      for (const [m, u] of [['GET', '/api/test/receive'], ['POST', '/api/test/receive'], ['GET', '/api/test/admin/receive'], ['POST', '/api/test/admin/receive/close']]) assert.equal((await M.call(m, u, { token: M.toks.admin })).status, 404, u);
      assert.equal('test_receive' in (await M.call('GET', '/api/health')).data, false); M.server.close();
    });
    await t('safety constants: Pi Testnet only, Horizon fixed in code, no Mainnet path', async () => {
      const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'server', 'academy', 'testreceive.js'), 'utf8');
      const { PASSPHRASE, HORIZON } = require('../server/academy/testreceive');
      assert.equal(PASSPHRASE, 'Pi Testnet'); assert.equal(HORIZON, 'https://api.testnet.minepi.com');
      assert.equal(/api\.mainnet\.minepi|Pi Network['"]/.test(src), false);
      assert.equal(/console\.(log|error)\([^)]*(SEED|seed)/.test(src), false);
    });
  } finally { done(); }
  console.log(`${n} test-receive test groups passed`);
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
