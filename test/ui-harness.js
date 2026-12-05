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
  await pg.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'academy.sql'), 'utf8'));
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
  let n = 0;
  const claude = {
    configured: true,
    async transcribe() { return 'Peux-tu expliquer encore, s\'il te plaît ?'; },
    async speak() { const pcm = Buffer.alloc(4800); const w = Buffer.alloc(44); w.write('RIFF', 0); w.writeUInt32LE(36 + pcm.length, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(24000, 24); w.writeUInt32LE(48000, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(pcm.length, 40); return Buffer.concat([w, pcm]); },
    async complete({ system }) {
      await new Promise((r) => setTimeout(r, 400));
      if (/multiple-choice quizzes/.test(system)) return JSON.stringify({ questions: [0, 1, 2, 3, 4].map((i) => ({ q: `What does print("hi") do? (${i + 1})`, options: ['Shows text on the screen', 'Deletes a file', 'Stops the program', 'Draws a picture'], answer: 0, explanation: 'print() shows text.' })) });
      if (/private notes/.test(system)) return 'Beginner.';
      n += 1;
      return n === 1 ? 'Welcome! Today we meet **variables**.\n\nA variable is a *named box* for a value.\n\n- name = "Ada"\n- age = 12\n\n```python\nname = "Ada"\nprint(name)\n```\n\nWhat do you think `print(name)` shows?' : 'Exactly! It shows Ada. Now try: what would `age + 1` give?';
    },
  };
  const app = createApp({ db, pi, claude, config: { jwtSecret: 'ui-test-secret-ui-test-secret', admins: ['admin'], validationKey: '', contactPiUsername: 'ADONASGO', rateScale: 100 } });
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
  outer.post('/__test/grant', express.json(), async (req, res) => {
    const u = (await pg.query('select id from users where username = $1', [req.body.username])).rows[0];
    const en = (await pg.query("insert into ai_enrollments (user_id, course_id, lang, level, age, tz) values ($1,$2,'en','beginner',25,'Africa/Porto-Novo') on conflict (user_id, course_id) do update set course_id = excluded.course_id returning id", [u.id, req.body.courseId || 'python-beginner'])).rows[0];
    await pg.query("insert into ai_subscriptions (enrollment_id, user_id, plan_id, price_pi, days, daily_cap, status, paid_at, starts_at, ends_at) values ($1,$2,'steady',3,30,100,'paid',now(),now(),now() + interval '30 days')", [en.id, u.id]);
    res.json({ ok: true });
  });
  outer.post('/__test/due', express.json(), async (req, res) => {
    await pg.query("update ai_enrollments set next_due_at = now() - interval '1 minute' where sched_minutes is not null");
    res.json({ ok: true });
  });
  outer.use(app);
  outer.listen(4100, () => console.log('ui harness on 4100'));
})();
