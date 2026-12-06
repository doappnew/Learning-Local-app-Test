'use strict';
// Testnet test module + payment fixes. Runs two apps: network "testnet" (module present) and default/mainnet (module absent).
const assert = require('node:assert/strict');
const { makeEnv } = require('./helpers');
const metrics = require('../server/academy/metrics');

async function boot(opts) {
  const env = await makeEnv({ users: { ann: 'Ann', bob: 'Bob', cy: 'Cy', admin: 'ADONASGO' }, ...opts });
  const server = env.app.listen(0); const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token, raw } = {}) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    if (raw) return { status: res.status, text: await res.text(), type: res.headers.get('content-type') };
    let data = null; try { data = await res.json(); } catch { /* none */ }
    return { status: res.status, data };
  };
  const login = async (n) => (await call('POST', '/api/auth', { body: { accessToken: `tok-${n}-0123456789` } })).data;
  const sql = async (text, params) => (await env.pg.query(text, params)).rows;
  return { env, server, call, login, sql };
}

async function main() {
  const T = await boot({ network: 'testnet' });
  const { env, call, login, sql } = T;
  const A = await login('ann'); const B = await login('bob'); const C = await login('cy'); const AD = await login('admin');
  let n = 0; const t = async (name, fn) => { await fn(); n += 1; console.log('ok -', name); };
  const enroll = async (who, courseId = 'python-beginner') => (await call('POST', '/api/academy/enroll', { token: who.token, body: { courseId, lang: 'fr', level: 'beginner', age: 22, tz: 'UTC' } })).data.id;
  let pn = 0;
  const pay = async (who, uname, eid, planId = 'intensive') => {
    const b = await call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: who.token, body: { planId } });
    assert.equal(b.status, 201, JSON.stringify(b.data));
    const pid = `tn-pay-${++pn}-abcdef`;
    env.registerSubPayment(pid, `uid-${uname}`, b.data.subscription.id, b.data.subscription.price_pi);
    await call('POST', '/api/academy/payments/approve', { token: who.token, body: { paymentId: pid, subscriptionId: b.data.subscription.id } });
    return { sub: b.data.subscription, pid, txid: `txn${pn}abcdefgh12` };
  };
  const complete = (who, p) => call('POST', '/api/academy/payments/complete', { token: who.token, body: { paymentId: p.pid, txid: p.txid } });

  await t('health: public, network, AI and DB state, no secrets', async () => {
    const r = await call('GET', '/api/health');
    assert.equal(r.status, 200);
    assert.deepEqual(Object.keys(r.data).sort(), ['ai_ready', 'db', 'network', 'ok', 'test_receive', 'version']);
    assert.equal(r.data.test_receive, 'désactivé'); assert.equal(r.data.network, 'testnet'); assert.equal(r.data.ai_ready, true); assert.equal(r.data.db, true); assert.equal(r.data.ok, true);
    env.claude.configured = false; assert.equal((await call('GET', '/api/health')).data.ai_ready, false); env.claude.configured = true;
  });

  await t('journey: the 7 steps come from real records, one by one', async () => {
    assert.equal((await call('GET', '/api/test/me')).status, 401);
    let m = (await call('GET', '/api/test/me', { token: A.token })).data;
    assert.equal(m.total, 7); assert.equal(m.done, 1); assert.equal(m.steps.signin, true); assert.equal(m.steps.enrolled, false);
    const eid = await enroll(A);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.enrolled, true);
    // a pending (unpaid) subscription is NOT a payment
    const p = await pay(A, 'ann', eid);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.paid, false);
    assert.equal((await complete(A, p)).status, 200);
    m = (await call('GET', '/api/test/me', { token: A.token })).data;
    assert.equal(m.steps.paid, true);
    // paid without txid does not count
    await sql("update ai_subscriptions set txid = null where id = $1", [p.sub.id]);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.paid, false);
    await sql("update ai_subscriptions set txid = $2 where id = $1", [p.sub.id, p.txid]);
    assert.equal((await call('POST', `/api/academy/enrollments/${eid}/chat`, { token: A.token, body: { unitIndex: 0, message: 'hello' } })).status, 200);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.tutor, true);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.quiz, false);
    const qz = await call('POST', `/api/academy/enrollments/${eid}/quiz`, { token: A.token, body: { unitIndex: 0 } });
    assert.equal(qz.status, 200, JSON.stringify(qz.data));
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.quiz, false, 'a quiz that is only generated is not a quiz done');
    await sql("update ai_quizzes set submitted_at = now(), score = 80 where enrollment_id = $1", [eid]);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.quiz, true);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.periods, false);
    await sql(`update ai_enrollments set sched_slots = '{"morning":480}'::jsonb where id = $1`, [eid]);
    assert.equal((await call('GET', '/api/test/me', { token: A.token })).data.steps.periods, true);
    assert.equal((await call('POST', '/api/test/feedback', { token: A.token, body: { category: 'tutor', text: 'Très bien' } })).status, 200);
    m = (await call('GET', '/api/test/me', { token: A.token })).data;
    assert.equal(m.done, 7);
    assert.equal((await call('GET', '/api/test/me', { token: B.token })).data.done, 1, 'someone else is unaffected');
  });

  await t('feedback: validated, escaped on display, limited, owner only', async () => {
    const bad = (body) => call('POST', '/api/test/feedback', { token: B.token, body });
    assert.equal((await bad({ category: 'nope', text: 'x' })).status, 400);
    assert.equal((await bad({ category: 'login', text: '   ' })).status, 400);
    assert.equal((await bad({ category: 'login', text: 'x'.repeat(501) })).status, 400);
    assert.equal((await call('POST', '/api/test/feedback', { body: { category: 'login', text: 'x' } })).status, 401);
    assert.equal((await bad({ category: 'display', text: '<script>alert(1)</script> http://evil.test' })).status, 200);
    for (let i = 0; i < 9; i++) await bad({ category: 'other', text: 'again ' + i });
    assert.equal((await bad({ category: 'other', text: 'one more' })).status, 429);
    assert.equal((await call('GET', '/api/test/admin/summary', { token: B.token })).status, 403, 'testers cannot read feedback');
    const s = (await call('GET', '/api/test/admin/summary', { token: AD.token })).data;
    assert.ok(s.feedback.some((f) => f.text.includes('<script>')), 'stored as plain text, escaped by the page');
    assert.ok(s.feedback.every((f) => f.username && f.category && f.created_at));
    const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'public', 'testnet.js'), 'utf8');
    assert.match(src, /esc\(f\.text\)/, 'owner page escapes the text');
  });

  await t('testers list: owner only, max 10, lowercase, duplicates merged', async () => {
    assert.equal((await call('GET', '/api/test/admin/testers', { token: A.token })).status, 403);
    assert.equal((await call('POST', '/api/test/admin/testers', { token: A.token, body: { pi_username: 'ann' } })).status, 403);
    assert.equal((await call('GET', '/api/test/admin/testers', { token: AD.token })).data.testers.length, 0);
    assert.equal((await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: 'bad name!' } })).status, 400);
    assert.equal((await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: '@Ann', label: 'Pionnier 1' } })).status, 200);
    assert.equal((await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: 'ANN' } })).status, 200);
    const l = (await call('GET', '/api/test/admin/testers', { token: AD.token })).data.testers;
    assert.equal(l.length, 1); assert.equal(l[0].pi_username, 'ann');
    for (let i = 0; i < 9; i++) assert.equal((await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: 'tester' + i } })).status, 200);
    assert.equal((await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: 'eleven' } })).status, 400);
    for (const x of (await call('GET', '/api/test/admin/testers', { token: AD.token })).data.testers) if (x.pi_username !== 'ann' && x.pi_username !== 'bob') await call('DELETE', `/api/test/admin/testers/${x.id}`, { token: AD.token });
    await call('POST', '/api/test/admin/testers', { token: AD.token, body: { pi_username: 'bob' } });
    assert.equal((await call('GET', '/api/test/admin/testers', { token: AD.token })).data.testers.length, 2);
  });

  await t('dashboard: per tester steps, subscription, others apart, "X of 5 paid", CSV without conversations', async () => {
    const s = (await call('GET', '/api/test/admin/summary', { token: AD.token })).data;
    assert.equal(s.needed, 5); assert.equal(s.paid_testers, 1);
    const ann = s.testers.find((x) => x.username === 'Ann'); const bob = s.testers.find((x) => x.username === 'Bob');
    assert.equal(ann.done, 7); assert.equal(ann.sub_status, 'paid'); assert.equal(ann.plan, 'intensive'); assert.ok(ann.paid_at); assert.ok(ann.messages_today >= 1);
    assert.equal(bob.sub_status, null); assert.equal(bob.done, 2);
    assert.ok(s.others.some((x) => x.username === 'Cy'), 'unlisted accounts appear under others');
    assert.ok(!s.testers.some((x) => x.username === 'Cy'));
    // a paid account that is not listed does not count towards the 5
    const eid = await enroll(C); assert.equal((await complete(C, await pay(C, 'cy', eid))).status, 200);
    assert.equal((await call('GET', '/api/test/admin/summary', { token: AD.token })).data.paid_testers, 1);
    const csv = await call('GET', '/api/test/admin/summary.csv', { token: AD.token, raw: true });
    assert.equal(csv.status, 200); assert.match(csv.type, /text\/csv/);
    assert.match(csv.text, /pi_username,label/); assert.ok(csv.text.includes('Ann'));
    assert.equal(csv.text.includes('hello'), false, 'no conversation content');
    assert.equal(JSON.stringify(s).includes('Tutor reply'), false);
    assert.equal((await call('GET', '/api/test/admin/summary.csv', { token: A.token, raw: true })).status, 403);
  });

  await t('quota: more than 5 Gemini 429 in one hour is reported to the owner', async () => {
    metrics.reset();
    assert.equal((await call('GET', '/api/test/admin/summary', { token: AD.token })).data.ai_quota_429_last_hour, 0);
    env.claudeState.fail = true;
    const eid = (await sql('select e.id from ai_enrollments e join users u on u.id = e.user_id where u.username = $1', ['Ann']))[0].id;
    env.claude.complete = (orig => async (a) => { const e = new Error('quota'); e.status = 429; throw e; })(env.claude.complete);
    for (let i = 0; i < 6; i++) await call('POST', `/api/academy/enrollments/${eid}/chat`, { token: A.token, body: { unitIndex: 0, message: 'again ' + i } });
    assert.ok((await call('GET', '/api/test/admin/summary', { token: AD.token })).data.ai_quota_429_last_hour > 5);
  });

  await t('subscribe: AI off => 503 ai_not_configured and no row is created', async () => {
    const eid = await enroll(B, 'english-a1');
    env.claude.configured = false;
    const before = (await sql('select count(*)::int as n from ai_subscriptions'))[0].n;
    const r = await call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: B.token, body: { planId: 'steady' } });
    assert.equal(r.status, 503); assert.equal(r.data.error, 'ai_not_configured');
    assert.equal((await sql('select count(*)::int as n from ai_subscriptions'))[0].n, before);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}`, { token: B.token })).data.ai_ready, false);
    env.claude.configured = true;
    assert.equal((await call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: B.token, body: { planId: 'steady' } })).status, 201);
  });

  await t('double /payments/complete at the same time: one active subscription, no incident', async () => {
    const eid = await enroll(B, 'spanish-a1');
    const p = await pay(B, 'bob', eid);
    const [x, y] = await Promise.all([complete(B, p), complete(B, p)]);
    assert.ok([x.status, y.status].every((s) => s === 200), JSON.stringify([x.data, y.data]));
    assert.equal((await sql("select count(*)::int as n from ai_subscriptions where enrollment_id = $1 and status = 'paid'", [eid]))[0].n, 1);
    assert.equal((await sql("select count(*)::int as n from ai_payment_incidents where status = 'open'"))[0].n, 0);
  });

  await t('Pi completed but activation failed: incident recorded, retried at next sign-in, owner can recheck', async () => {
    const eid = await enroll(C, 'french-a1');
    const p = await pay(C, 'cy', eid);
    // simulate the database refusing the activation once
    await sql("create or replace function tn_block() returns trigger language plpgsql as $$ begin raise exception 'blocked'; end $$");
    await sql("create trigger tn_block_t before update on ai_subscriptions for each row when (new.status = 'paid') execute function tn_block()");
    const r = await complete(C, p);
    assert.ok(r.status >= 400);
    let inc = await sql("select * from ai_payment_incidents where pi_payment_id = $1", [p.pid]);
    assert.equal(inc.length, 1); assert.equal(inc[0].kind, 'activation_failed'); assert.equal(inc[0].status, 'open'); assert.equal(inc[0].txid, p.txid);
    await call('POST', `/api/academy/payments/complete`, { token: C.token, body: { paymentId: p.pid, txid: p.txid } });
    assert.equal((await sql("select count(*)::int as n from ai_payment_incidents where pi_payment_id = $1", [p.pid]))[0].n, 1, 'no duplicate incident');
    assert.equal((await call('GET', '/api/academy/admin/incidents', { token: C.token })).status, 403);
    assert.equal((await call('GET', '/api/academy/admin/incidents', { token: AD.token })).data.incidents.length >= 1, true);
    await sql('drop trigger tn_block_t on ai_subscriptions');
    assert.equal((await call('GET', '/api/academy/me', { token: C.token })).status, 200); // sign-in retry
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [p.sub.id]))[0].status, 'paid');
    assert.equal((await sql("select status from ai_payment_incidents where pi_payment_id = $1", [p.pid]))[0].status, 'resolved');
    // owner "Revérifier" on an open incident whose payment is cancelled on Pi
    const eid2 = await enroll(B, 'german-a1').catch(() => null);
    const e3 = eid2 || await enroll(B, 'english-a1');
    const q2 = await call('POST', `/api/academy/enrollments/${e3}/subscribe`, { token: B.token, body: { planId: 'relaxed' } });
    const pid2 = 'tn-recheck-1-abcdef'; env.registerSubPayment(pid2, 'uid-bob', q2.data.subscription.id, q2.data.subscription.price_pi);
    await sql("update ai_subscriptions set pi_payment_id = $2 where id = $1", [q2.data.subscription.id, pid2]);
    const [bobRow] = await sql("select id from users where username = 'Bob'");
    const [ins] = await sql("insert into ai_payment_incidents (user_id, subscription_id, pi_payment_id, kind) values ($1,$2,$3,'activation_failed') returning id", [bobRow.id, q2.data.subscription.id, pid2]);
    env.payments[pid2].status.cancelled = true;
    const rc = await call('POST', `/api/academy/admin/incidents/${ins.id}/recheck`, { token: AD.token });
    assert.equal(rc.status, 200); assert.equal(rc.data.status, 'cancelled');
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [q2.data.subscription.id]))[0].status, 'cancelled');
  });

  await t('approved but never completed: abandoned subscription is cancelled at reconnection', async () => {
    const eid = await enroll(A, 'english-a1');
    const stale = await call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: A.token, body: { planId: 'steady' } });
    const fresh = await call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: A.token, body: { planId: 'relaxed' } });
    await sql("update ai_subscriptions set created_at = now() - interval '31 minutes' where id = $1", [stale.data.subscription.id]);
    await call('GET', '/api/academy/me', { token: A.token });
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [stale.data.subscription.id]))[0].status, 'cancelled');
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [fresh.data.subscription.id]))[0].status, 'pending', 'recent ones are left alone');
    // one with a Pi payment id is never expired by this rule (money may be in flight)
    const p = await pay(A, 'ann', eid, 'steady');
    await sql("update ai_subscriptions set created_at = now() - interval '2 hours' where pi_payment_id = $1", [p.pid]);
    await call('GET', '/api/academy/me', { token: A.token });
    assert.equal((await sql('select status from ai_subscriptions where pi_payment_id = $1', [p.pid]))[0].status, 'pending');
  });

  await t('payment logs: step, status and code only, never a key, token or txid', async () => {
    const lines = []; const orig = console.log; console.log = (...a) => { lines.push(a.join(' ')); };
    try {
      const eid = await enroll(B, 'english-a1');
      const p = await pay(B, 'bob', eid, 'steady'); await complete(B, p);
    } finally { console.log = orig; }
    const pl = lines.filter((l) => l.startsWith('academy-pay '));
    assert.ok(pl.some((l) => /^academy-pay approve ok -$/.test(l)) && pl.some((l) => /^academy-pay complete ok -$/.test(l)), pl.join('|'));
    assert.ok(pl.every((l) => /^academy-pay [a-z]+ \S+ \S+$/.test(l)));
    assert.equal(lines.some((l) => l.includes('tok-') || l.includes('txn')), false);
  });

  await t('test module is present on testnet, and in the guide files', async () => {
    const fs = require('node:fs'); const path = require('node:path');
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'docs', 'TESTEURS.md')));
    assert.match(fs.readFileSync(path.join(__dirname, '..', 'docs', 'TESTEURS.md'), 'utf8'), /Test-Pi/);
  });
  await t('welcome page and legal gate: drop + name animation, privacy and terms links, bilingual, accept only after reading; guide page bilingual; skipped for automated browsers', async () => {
    const fs = require('node:fs'); const path = require('node:path');
    const pub = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
    const html = pub('index.html');
    assert.ok(html.indexOf('/guide.js') > 0 && html.indexOf('/welcome.js') > html.indexOf('/guide.js') && html.indexOf('/welcome.js') < html.indexOf('/app.js'));
    const w = pub('welcome.js'); const css = pub('styles.css');
    assert.match(w, /navigator\.webdriver/); assert.match(w, /sessionStorage/); assert.match(w, /\/api\/consent/); assert.match(w, /gt-go/); assert.match(w, /welcome-bg\.jpg/); assert.match(w, /montserrat-800/); assert.match(w, /introTitle/); assert.match(w, /id = 'signlock'/); assert.match(w, /data-action="sign-in"/); assert.match(w, /ll_token/); assert.match(w, /introLead/); assert.equal(/data-doc="privacy"[^`]*flow/.test(w), false); assert.match(w, /gt-slide/);
    assert.match(w, /data-doc="privacy"/); assert.match(w, /data-doc="terms"/); assert.equal(/href="#\/guide"/.test(w), false, 'the welcome page only links to the legal texts');
    assert.match(w, /scrollTop/); assert.match(w, /disabled/); // the accept button stays disabled until the end of the text and the box is ticked
    const tx = w.split('const TX = {')[1]; const en = tx.split('    en: {')[1].split('    fr: {')[0]; const fr = tx.split('    fr: {')[1].split('  };')[0];
    for (const k of ['privacy', 'terms', 'step', 'back', 'cont', 'hint', 'ready', 'check', 'accept', 'loading', 'fail', 'retry', 'tap']) { assert.ok(new RegExp(`${k}:`).test(en), 'en ' + k); assert.ok(new RegExp(`${k}:`).test(fr), 'fr ' + k); }
    assert.equal(/FCFA|7c3aed|8b5cf6|6d28d9/i.test(w + css.slice(css.indexOf('/* v27'))), false);
    const g = pub('guide.js'); const ge = g.split('    en: {')[1].split('    fr: {')[0]; const gf = g.split('    fr: {')[1];
    const n = (x) => (x.match(/\['/g) || []).length; assert.equal(n(ge), n(gf)); assert.ok(n(ge) >= 5);
    assert.match(pub('app.js'), /#\\\/guide/); assert.equal(/data-action="tn-guide"/.test(pub('testnet.js')), false);
  });

  T.server.close();

  // ---------------- Mainnet: the module must not exist
  const M = await boot({}); // no network given => mainnet
  const MA = await M.login('ann'); const MAD = await M.login('admin');
  await t('mainnet: no test route exists, health says mainnet, payment fixes still apply', async () => {
    assert.equal((await M.call('GET', '/api/health')).data.network, 'mainnet');
    for (const [m, u] of [['GET', '/api/test/me'], ['POST', '/api/test/feedback'], ['GET', '/api/test/admin/summary'], ['GET', '/api/test/admin/testers'], ['GET', '/api/test/admin/summary.csv']]) {
      const r = await M.call(m, u, { token: MAD.token, body: m === 'POST' ? { category: 'login', text: 'x' } : undefined });
      assert.equal(r.status, 404, `${m} ${u} must not exist on mainnet (got ${r.status})`);
    }
    const eid = (await M.call('POST', '/api/academy/enroll', { token: MA.token, body: { courseId: 'python-beginner', lang: 'fr', level: 'beginner', age: 22, tz: 'UTC' } })).data.id;
    M.env.claude.configured = false;
    assert.equal((await M.call('POST', `/api/academy/enrollments/${eid}/subscribe`, { token: MA.token, body: { planId: 'steady' } })).status, 503);
  });
  M.server.close();
  console.log(`${n} testnet test groups passed`);
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
