'use strict';
// Shared test harness: real app + in-memory Postgres (PGlite) + fake Pi platform.
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require('@electric-sql/pglite');
const { createApp } = require('../server/app');

async function makeEnv({ admins = ['adonasgo'], users = {} } = {}) {
  const { btree_gist } = await import('@electric-sql/pglite/contrib/btree_gist');
  const pg = new PGlite({ extensions: { btree_gist } });
  await pg.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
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
  // `config` is returned so a test can switch a setting (read on every request) and restore it.
  const config = { jwtSecret: 'test-secret-test-secret', admins, validationKey: 'KEY123', contactPiUsername: 'ADONASGO', rateScale: 1000, network: 'testnet', allowEarlyComplete: false };
  const app = createApp({ db, pi, config });
  return { pg, db, app, pi, payments, calls, registerPayment, config };
}

module.exports = { makeEnv };
