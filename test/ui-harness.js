'use strict';
// Local-only harness for the browser smoke test: real app + in-memory Postgres + fake Pi platform.
const express = require('express');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require('@electric-sql/pglite');
const { createApp } = require('../server/app');

(async () => {
  const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
  const pg = new PGlite({ extensions: { btree_gist } });
  await pg.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
  const db = { async query(t, p) { const r = await pg.query(t, p); return { rows: r.rows, rowCount: r.affectedRows != null ? r.affectedRows : r.rows.length }; } };
  const tokens = { 'tok-teacher-0123456789': { uid: 'uid-teacher', username: 'Teacher' }, 'tok-learner-0123456789': { uid: 'uid-learner', username: 'Learner' }, 'tok-admin-0123456789': { uid: 'uid-admin', username: 'Admin' } };
  const payments = {};
  const pi = {
    async me(t) { if (!tokens[t]) throw Object.assign(new Error('pi_api_error'), { status: 401 }); return tokens[t]; },
    async getPayment(id) { if (!payments[id]) throw Object.assign(new Error('pi_api_error'), { status: 404 }); return JSON.parse(JSON.stringify(payments[id])); },
    async approve(id) { payments[id].status.developer_approved = true; },
    async complete(id, txid) { payments[id].status.developer_completed = true; payments[id].transaction = { txid }; },
    async cancel(id) { payments[id].status.cancelled = true; },
  };
  const app = createApp({ db, pi, config: { jwtSecret: 'ui-test-secret-ui-test-secret', admins: ['admin'], validationKey: '', contactPiUsername: 'ADONASGO', rateScale: 100 } });
  const outer = express();
  outer.post('/__test/register', express.json(), (req, res) => {
    const { id, uid, amount, bookingId } = req.body;
    payments[id] = { identifier: id, user_uid: uid, amount, metadata: { bookingId }, status: { developer_approved: false, developer_completed: false, cancelled: false, user_cancelled: false }, transaction: null };
    res.json({ ok: true });
  });
  outer.post('/__test/shift', express.json(), async (req, res) => {
    const { id, minutes } = req.body;
    await pg.query(`update bookings set starts_at = now() + ($2 || ' minutes')::interval, ends_at = now() + ($2 || ' minutes')::interval + interval '60 minutes' where id = $1`, [id, String(minutes)]);
    res.json({ ok: true });
  });
  outer.use(app);
  outer.listen(4100, () => console.log('ui harness on 4100'));
})();
