'use strict';
// Legal acceptance (v44): recorded once per user and version, only when signed in, bad versions refused.
const assert = require('node:assert/strict');
const { makeEnv } = require('./helpers');

(async () => {
  const env = await makeEnv({ users: { a: 'UserA', b: 'UserB' } });
  const server = env.app.listen(0); const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token } = {}) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let data = null; try { data = await res.json(); } catch { /* none */ }
    return { status: res.status, data };
  };
  const ta = (await call('POST', '/api/auth', { body: { accessToken: 'tok-a-0123456789' } })).data.token;
  const tb = (await call('POST', '/api/auth', { body: { accessToken: 'tok-b-0123456789' } })).data.token;
  const rows = async () => (await env.pg.query('select u.username, l.version, l.lang from legal_acceptances l join users u on u.id = l.user_id order by u.username, l.version')).rows;

  assert.equal((await call('POST', '/api/consent', { body: { version: '2026-12-06' } })).status, 401, 'needs a session');
  assert.equal((await call('POST', '/api/consent', { token: ta, body: { version: 'x; drop table users' } })).status, 400);
  assert.equal((await call('POST', '/api/consent', { token: ta, body: {} })).status, 400);
  assert.equal((await rows()).length, 0);

  assert.equal((await call('POST', '/api/consent', { token: ta, body: { version: '2026-12-06', lang: 'fr' } })).status, 200);
  assert.equal((await call('POST', '/api/consent', { token: ta, body: { version: '2026-12-06', lang: 'en' } })).status, 200, 'second call is harmless');
  assert.equal((await call('POST', '/api/consent', { token: tb, body: { version: '2026-12-06', lang: 'zz' } })).status, 200);
  assert.equal((await call('POST', '/api/consent', { token: ta, body: { version: '2027-02-01' } })).status, 200, 'a new version is a new row');
  const r = await rows();
  assert.deepEqual(r.map((x) => `${x.username}:${x.version}:${x.lang}`), ['UserA:2026-12-06:fr', 'UserA:2027-02-01:en', 'UserB:2026-12-06:en']);
  server.close();
  console.log('consent.test.js: ok');
})().catch((e) => { console.error(e); process.exit(1); });
