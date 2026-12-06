'use strict';
// Shared test harness: real app + in-memory Postgres (PGlite) + fake Pi platform.
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require('@electric-sql/pglite');
const { createApp } = require('../server/app');

async function makeEnv({ admins = ['adonasgo'], users = {}, network, extra = {} } = {}) {
  const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
  const pg = new PGlite({ extensions: { btree_gist } });
  await pg.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
  await pg.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'academy.sql'), 'utf8'));
  const db = {
    async query(text, params) {
      const r = await pg.query(text, params);
      return { rows: r.rows, rowCount: r.affectedRows != null ? r.affectedRows : r.rows.length };
    },
  };
  const tokens = {};
  for (const [name, uname] of Object.entries(users)) tokens[`tok-${name}-0123456789`] = { uid: `uid-${name}`, username: uname };
  const payments = {};
  const calls = [];
  const err = (status) => { const e = new Error('pi_api_error'); e.status = status; return e; };
  const pi = {
    async me(t) { if (!tokens[t]) throw err(401); return tokens[t]; },
    async getPayment(id) { calls.push(['get', id]); if (!payments[id]) throw err(404); return JSON.parse(JSON.stringify(payments[id])); },
    async approve(id) { calls.push(['approve', id]); payments[id].status.developer_approved = true; },
    async complete(id, txid) { calls.push(['complete', id, txid]); payments[id].status.developer_completed = true; payments[id].transaction = { txid, verified: true }; },
    async cancel(id) { calls.push(['cancel', id]); payments[id].status.cancelled = true; },
  };
  const registerPayment = (id, uid, bookingId, amount) => {
    payments[id] = { identifier: id, user_uid: uid, amount, metadata: { bookingId }, status: { developer_approved: false, developer_completed: false, cancelled: false, user_cancelled: false }, transaction: null };
  };
  // Fake Claude: records every call; a quiz request returns JSON, a memory request returns notes.
  const claudeCalls = [];
  const claudeState = { fail: false, badQuiz: false, ttsFail: false, sttFail: false };
  const ttsCalls = []; const ttsOpts = [];
  const claude = {
    configured: true,
    async transcribe() { if (claudeState.sttFail) { const e = new Error('stt_unavailable'); e.status = 503; throw e; } return 'Bonjour professeur, peux-tu expliquer encore ?'; },
    async speak(text, opts) { ttsCalls.push(text); ttsOpts.push(opts); if (claudeState.ttsFail) { const e = new Error('tts_unavailable'); e.status = 503; throw e; } return Buffer.from('RIFF....WAVEfake'); },
    async complete({ system, messages, maxTokens }) {
      claudeCalls.push({ system, messages, maxTokens });
      if (claudeState.fail) { const e = new Error('ai_unavailable'); e.status = 529; throw e; }
      if (/multiple-choice quizzes/.test(system)) {
        if (claudeState.badQuiz) return 'sorry, no json';
        return JSON.stringify({ questions: [0, 1, 2, 3, 4].map((i) => ({ q: `Question ${i + 1}?`, options: ['A', 'B', 'C', 'D'], answer: i % 4, explanation: `Because ${i}.` })) });
      }
      if (/dense, accurate lesson notes/.test(system)) return 'MATERIAL: goals, concepts, examples, exercises.';
      if (/private notes about a learner/.test(system)) return 'Learner is a beginner, learns best with examples.';
      return `Tutor reply ${claudeCalls.length}: here is one small idea. What do you think?`;
    },
  };
  // `config` is returned so a test can switch a setting (read on every request) and restore it.
  const config = { jwtSecret: 'test-secret-test-secret', admins, validationKey: 'KEY123', contactPiUsername: 'ADONASGO', rateScale: 1000, network, ...extra, allowEarlyComplete: false };
  const app = createApp({ db, pi, claude, config });
  const registerSubPayment = (id, uid, subscriptionId, amount) => {
    payments[id] = { identifier: id, user_uid: uid, amount, metadata: { subscriptionId }, status: { developer_approved: false, developer_completed: false, cancelled: false, user_cancelled: false }, transaction: null };
  };
  return { pg, db, app, pi, payments, calls, registerPayment, registerSubPayment, claude, claudeCalls, claudeState, ttsCalls, ttsOpts, config };
}

module.exports = { makeEnv };
