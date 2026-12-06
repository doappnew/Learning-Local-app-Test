'use strict';
const { Pool } = require('pg');
const { createApp } = require('./app');
const { createPiClient } = require('./pi');
const { createAiClient } = require('./academy/tutor');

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

const { provider, client: claude } = createAiClient(process.env);
if (!claude.configured) console.warn('No AI key (GEMINI_API_KEY or ANTHROPIC_API_KEY): the Academy catalog works, but the AI teacher is disabled.');
else console.log(`AI teacher engine: ${provider} / ${claude.model}`);

const app = createApp({
  db: pool,
  claude,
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
// Lesson-time reminders for the Academy (also created lazily when a learner opens the app).
setInterval(() => app.academyTick().catch((e) => console.error('academy tick failed', e.message)), 60_000).unref();

// Keep-alive: a free Render instance sleeps after ~15 min without traffic. While it is awake it pings its own public
// address every 10 min (KEEP_ALIVE=0 turns this off). An external pinger on /api/health is still the safest backup.
const selfUrl = process.env.RENDER_EXTERNAL_URL || process.env.KEEP_ALIVE_URL;
if (selfUrl && process.env.KEEP_ALIVE !== '0') {
  setInterval(() => { fetch(selfUrl.replace(/\/$/, '') + '/api/health').catch(() => {}); }, 10 * 60_000).unref();
}
