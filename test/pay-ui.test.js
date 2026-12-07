'use strict';
// Simulated interface: loads public/academy.js with a fake window and a fake Pi SDK and checks the payment button logic.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'public', 'academy.js'), 'utf8');

function setup({ authenticate, createPayment, username = 'Learner' }) {
  const log = [];
  const toasts = [];
  const win = { Pi: { authenticate: (...a) => { log.push('authenticate:' + a[0].join(',')); return authenticate(...a); }, createPayment: (...a) => { log.push('createPayment'); return createPayment(...a); } } };
  const sandbox = { window: win, document: { addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, createElement() { return {}; }, hidden: false }, console: { error() {}, log() {} }, setTimeout, clearTimeout, setInterval() { return 0; }, navigator: {}, Intl, Date, JSON, Math, Set, Map, Number, String, Object, Array, Promise, Error, encodeURIComponent, decodeURIComponent, parseInt, isNaN };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const state = { user: { username }, paying: false, lang: 'en' };
  const ctx = {
    state, toast: (m, err) => toasts.push([m, !!err]), refresh() {}, isPiBrowser: () => true, initPi: () => true,
    api: async (url, o) => { log.push(`api:${(o && o.method) || 'GET'} ${url}`); if (/\/subscribe$/.test(url)) return { subscription: { id: 'sub-1', price_pi: 3, days: 30 } }; return {}; },
    actions: {}, view: () => ({}), loading() {}, failed() {}, openModal() {}, closeModal() {},
  };
  try { win.LLAcademy.init(ctx); } catch { /* init may touch the DOM; the pay helpers only need ctx */ }
  return { log, toasts, state, pay: win.LLAcademy._pay };
}

(async () => {
  let passed = 0;
  const t = async (name, fn) => { await fn(); passed += 1; console.log('ok -', name); };

  await t('pay UI: authenticate (username + payments) runs BEFORE subscribe and createPayment', async () => {
    const env = setup({ authenticate: async () => ({ accessToken: 'x', user: { username: 'Learner' } }), createPayment() {} });
    await env.pay.buyPlan('enr-1', 'steady', { disabled: false });
    assert.deepEqual(env.log.slice(0, 3), ['authenticate:username,payments', 'api:POST /academy/enrollments/enr-1/subscribe', 'createPayment']);
  });

  await t('pay UI: the user refuses or authenticate fails => no subscription is created, button freed, clear message', async () => {
    const env = setup({ authenticate: async () => { throw new Error('User cancelled'); }, createPayment() {} });
    const btn = { disabled: false };
    await env.pay.buyPlan('enr-1', 'steady', btn);
    assert.equal(env.log.some((l) => /subscribe/.test(l)), false);
    assert.equal(env.log.includes('createPayment'), false);
    assert.equal(btn.disabled, false); assert.equal(env.state.paying, false);
    assert.equal(env.toasts.length, 1); assert.equal(env.toasts[0][1], true);
  });

  await t('pay UI: a different Pi account than the signed-in one is refused before any subscription', async () => {
    const env = setup({ authenticate: async () => ({ accessToken: 'x', user: { username: 'Someone' } }), createPayment() {} });
    await env.pay.buyPlan('enr-1', 'steady', { disabled: false });
    assert.equal(env.log.some((l) => /subscribe/.test(l)), false);
  });

  await t('pay UI: an incomplete payment found at that moment is sent to /payments/incomplete before continuing', async () => {
    const env = setup({ authenticate: async (_s, onIncomplete) => { onIncomplete({ identifier: 'p1' }); return { accessToken: 'x', user: { username: 'Learner' } }; }, createPayment() {} });
    await env.pay.buyPlan('enr-1', 'steady', { disabled: false });
    const iInc = env.log.findIndex((l) => /payments\/incomplete/.test(l)); const iSub = env.log.findIndex((l) => /subscribe/.test(l));
    assert.ok(iInc >= 0 && iInc < iSub);
  });

  await t('pay UI: the SDK error message is shown instead of a generic one', async () => {
    const env = setup({ authenticate: async () => ({ accessToken: 'x', user: { username: 'Learner' } }), createPayment: (_d, cb) => cb.onError(new Error('App Wallet Misconfigured')) });
    await env.pay.buyPlan('enr-1', 'steady', { disabled: false });
    assert.ok(env.toasts.some((x) => /App Wallet Misconfigured/.test(x[0])));
  });

  await t('pay UI: authentication is asked once per page, not on every click', async () => {
    const env = setup({ authenticate: async () => ({ accessToken: 'x', user: { username: 'Learner' } }), createPayment() {} });
    await env.pay.ensurePayAuth(); await env.pay.ensurePayAuth();
    assert.equal(env.log.filter((l) => l.startsWith('authenticate')).length, 1);
  });

  await t('pay UI: fast path - permission already given and booking prepared => createPayment is called at once, no authenticate, no await', async () => {
    const env = setup({ authenticate: async () => ({ accessToken: 'x', user: { username: 'Learner' } }), createPayment() {} });
    env.pay.setPayAuthed();
    await env.pay.prepareSub('enr-1', 'steady');
    const before = env.log.length;
    const btn = { disabled: false, textContent: 'Pay' };
    const p = env.pay.buyPlan('enr-1', 'steady', btn); // NOT awaited: everything up to createPayment must already have run
    assert.equal(env.log.slice(before).includes('createPayment'), true);
    assert.equal(env.log.filter((l) => l.startsWith('authenticate')).length, 0);
    assert.equal(env.state.paying, true); // a second tap is stopped by the flag
    await env.pay.buyPlan('enr-1', 'steady', btn);
    assert.equal(env.toasts.length, 1); // 'payment already in progress'
    await p;
  });

  console.log(`${passed} pay UI test groups passed`);
})().catch((e) => { console.error(e); process.exit(1); });
