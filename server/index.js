'use strict';
const { Pool } = require('pg');
const { createApp } = require('./app');
const { createPiClient } = require('./pi');

const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}
if (!process.env.PI_API_KEY) {
  console.warn('PI_API_KEY is not set: sign-in works, but payments will fail until it is added.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});
pool.on('error', (e) => console.error('db pool error', e.message));

const app = createApp({
  db: pool,
  pi: createPiClient({ apiKey: process.env.PI_API_KEY || '' }),
  config: {
    jwtSecret: process.env.JWT_SECRET,
    admins: (process.env.ADMIN_USERNAMES || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
    validationKey: process.env.PI_VALIDATION_KEY || '',
    contactPiUsername: process.env.CONTACT_PI_USERNAME || '',
    network: (process.env.PI_NETWORK || 'testnet').trim().toLowerCase(),
    allowEarlyComplete: process.env.ALLOW_EARLY_COMPLETE === '1',
  },
});

console.log(`Pi network: ${(process.env.PI_NETWORK || 'testnet').trim().toLowerCase()}`
  + (process.env.ALLOW_EARLY_COMPLETE === '1' ? ' · early lesson confirmation enabled (testing only)' : ''));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Learning Local listening on ${port}`));
// Time-based transitions also run lazily on reads; this timer just keeps queues fresh while the service is awake.
setInterval(() => app.sweep().catch((e) => console.error('sweep failed', e.message)), 5 * 60_000).unref();
