'use strict';
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const path = require('path');
const B = require('./booking');
const { mountAcademy } = require('./academy/routes');
const { mountTestModule } = require('./academy/testmodule');
const { mountTestReceive } = require('./academy/testreceive');
const { mountConsent } = require('./academy/consent');
const metrics = require('./academy/metrics');

const CATEGORIES = [
  'Languages', 'Math & Science', 'Technology & Coding', 'Business & Finance',
  'Arts & Music', 'Trades & Skills', 'Exam Prep', 'Kids & School', 'Health & Wellness', 'Other',
];
const MODES = ['online', 'in_person', 'both'];
const LEVELS = ['all', 'beginner', 'intermediate', 'advanced'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAYMENT_ID_RE = /^[A-Za-z0-9_-]{6,120}$/;
const TXID_RE = /^[A-Za-z0-9]{6,200}$/;

class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
const bad = (code) => new HttpError(400, code);
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function str(v, { min = 0, max, field }) {
  if (typeof v !== 'string') { if (min === 0 && v == null) return ''; throw bad(`${field}_invalid`); }
  const s = v.trim();
  if (s.length < min || s.length > max) throw bad(`${field}_length`);
  return s;
}
function num(v, { min, max, field, integer = false }) {
  const n = typeof v === 'string' ? Number(v) : v;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max) throw bad(`${field}_range`);
  if (integer && !Number.isInteger(n)) throw bad(`${field}_integer`);
  return n;
}
const PAID_STATES = ['paid', 'confirmed', 'completed', 'disputed', 'refunded'];
const sameAmount = (a, b) => Math.abs(Number(a) - Number(b)) < 1e-6;

/**
 * Builds the Express app. `db` needs query(text, params) -> { rows, rowCount }.
 * `pi` needs me/getPayment/approve/complete/cancel (see pi.js).
 */
function createApp({ db, pi, config, claude }) {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  // The app is shown inside Pi Browser (and PiNet), so framing and strict CSP are relaxed on purpose.
  app.use(helmet({
    contentSecurityPolicy: false,
    frameguard: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
  }));
  const jsonSmall = express.json({ limit: '128kb' });
  app.use((req, res, next) => ((req.method === 'PUT' && req.path.startsWith('/api/academy/admin/images/')) || (req.method === 'POST' && /^\/api\/academy\/enrollments\/[^/]+\/stt$/.test(req.path)) ? next() : jsonSmall(req, res, next)));

  let academy = null; // set when the Academy routes are mounted (below)
  const q = (text, params) => db.query(text, params);
  const isAdmin = (user) => !!user && config.admins.includes(String(user.username).toLowerCase());

  // ---------- Rate limits ----------
  // Mobile carriers often share one IP between many users, so the limits are generous per IP.
  const scale = config.rateScale || 1;
  const apiLimiter = rateLimit({ windowMs: 60_000, limit: 600 * scale, standardHeaders: true, legacyHeaders: false });
  const writeLimiter = rateLimit({ windowMs: 60_000, limit: 120 * scale, standardHeaders: true, legacyHeaders: false });
  const authLimiter = rateLimit({ windowMs: 60_000, limit: 60 * scale, standardHeaders: true, legacyHeaders: false });
  app.use('/api', apiLimiter);

  // ---------- Auth ----------
  const requireAuth = ah(async (req, _res, next) => {
    const h = req.get('authorization') || '';
    const m = /^Bearer (.+)$/.exec(h);
    if (!m) throw new HttpError(401, 'unauthorized');
    let payload;
    try { payload = jwt.verify(m[1], config.jwtSecret, { algorithms: ['HS256'] }); } catch { throw new HttpError(401, 'unauthorized'); }
    const r = await q('select id, pi_uid, username from users where id = $1', [payload.sub]);
    if (!r.rows[0] || r.rows[0].pi_uid.startsWith('deleted-')) throw new HttpError(401, 'unauthorized');
    req.user = r.rows[0];
    next();
  });

  const network = String(config.network || process.env.PI_NETWORK || 'mainnet').toLowerCase() === 'testnet' ? 'testnet' : 'mainnet';
  const APP_VERSION = config.version || process.env.APP_VERSION || require('../package.json').version;
  let testReceiveOn = false;
  // public, no secret: only yes/no states
  app.get('/api/health', ah(async (_req, res) => {
    let dbOk = false; try { await q('select 1'); dbOk = true; } catch { /* reported as false */ }
    res.json({ ok: dbOk, network, ai_ready: !!(claude && claude.configured), db: dbOk, version: APP_VERSION, ...(network === 'testnet' ? { test_receive: testReceiveOn ? 'activé' : 'désactivé' } : {}) });
  }));

  app.get('/api/config', ah(async (_req, res) => {
    const c = await q('select id, name, country from cities order by country, name');
    res.json({
      categories: CATEGORIES, modes: MODES, levels: LEVELS, cities: c.rows,
      contact: config.contactPiUsername || null,
      network: config.network || 'testnet',
      policy: {
        full_refund_hours: 24, confirm_hours: 24, auto_complete_hours: 48, dispute_hours: 72, late_cancel_refund_pct: 50,
        horizon_days: B.HORIZON_DAYS, commission_pct: 0,
      },
    });
  }));

  const audit = (bookingId, kind, actor, detail = '') =>
    q('insert into booking_events (booking_id, kind, actor, detail) values ($1,$2,$3,$4)', [bookingId, kind, actor, detail]);

  const PROFILE_SQL = `select u.id, u.username, u.display_name, u.bio, u.skills, u.city_id, c.name as city, c.country,
    (u.photo is not null) as has_photo, u.created_at from users u left join cities c on c.id = u.city_id`;

  app.post('/api/auth', authLimiter, ah(async (req, res) => {
    const accessToken = req.body && req.body.accessToken;
    if (typeof accessToken !== 'string' || accessToken.length < 10 || accessToken.length > 4000) throw bad('token_invalid');
    let me;
    try { me = await pi.me(accessToken); } catch (e) {
      throw new HttpError(401, 'pi_verification_failed');
    }
    if (!me || typeof me.uid !== 'string' || typeof me.username !== 'string') throw new HttpError(401, 'pi_verification_failed');
    const r = await q(
      `insert into users (pi_uid, username) values ($1, $2)
       on conflict (pi_uid) do update set username = excluded.username, last_login = now()
       returning id, pi_uid, username`, [me.uid, me.username]);
    const user = r.rows[0];
    const token = jwt.sign({ sub: user.id }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '7d' });
    res.json({ token, user: { id: user.id, username: user.username, admin: isAdmin(user) } });
  }));

  app.get('/api/me', requireAuth, ah(async (req, res) => {
    const r = await q(`${PROFILE_SQL} where u.id = $1`, [req.user.id]);
    res.json({ ...r.rows[0], admin: isAdmin(req.user) });
  }));

  const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
  app.put('/api/me/profile', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = req.body || {};
    const display = str(b.display_name, { max: 40, field: 'display_name' });
    const bio = str(b.bio, { max: 600, field: 'bio' });
    const skills = str(b.skills, { max: 200, field: 'skills' });
    let cityId = null;
    if (b.city_id !== '' && b.city_id != null) {
      cityId = num(b.city_id, { min: 1, max: 100000, field: 'city', integer: true });
      const c = await q('select 1 from cities where id = $1', [cityId]);
      if (!c.rows[0]) throw bad('city_invalid');
    }
    let photoSql = ''; const params = [req.user.id, display, bio, skills, cityId];
    if (b.photo === null) { photoSql = ', photo = null'; }
    else if (typeof b.photo === 'string') {
      if (b.photo.length > 90_000 || !PHOTO_RE.test(b.photo)) throw bad('photo_invalid');
      params.push(b.photo); photoSql = `, photo = $${params.length}`;
    }
    await q(`update users set display_name = $2, bio = $3, skills = $4, city_id = $5${photoSql} where id = $1`, params);
    res.json({ ok: true });
  }));

  app.get('/api/users/:id/photo', ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q('select photo from users where id = $1', [req.params.id]);
    const m = r.rows[0] && r.rows[0].photo && /^data:(image\/[a-z]+);base64,(.+)$/.exec(r.rows[0].photo);
    if (!m) throw new HttpError(404, 'not_found');
    res.set('Cache-Control', 'public, max-age=300').type(m[1]).send(Buffer.from(m[2], 'base64'));
  }));

  // Account deletion: personal identifiers are anonymised; payment records are kept for accounting.
  app.delete('/api/me', requireAuth, writeLimiter, ah(async (req, res) => {
    const id = req.user.id;
    const open = await q(
      `select count(*)::int as n from bookings where (learner_id = $1 or tutor_id = $1)
         and (status in ('paid','confirmed','disputed') or payout_status = 'pending' or refund_status = 'pending')`, [id]);
    if (open.rows[0].n > 0) throw new HttpError(409, 'has_active_bookings');
    await q("update bookings set status = 'cancelled', cancel_reason = 'account_deleted' where (learner_id = $1 or tutor_id = $1) and status = 'pending'", [id]);
    await q('update lessons set active = false where tutor_id = $1', [id]);
    await q('delete from availability where tutor_id = $1', [id]);
    await q('delete from favorites where user_id = $1 or tutor_id = $1', [id]);
    await q('delete from requests where user_id = $1', [id]);
    await academy.purgeUser(id);
    await q(`update users set pi_uid = $2, username = $3, display_name = '', bio = '', skills = '', photo = null, city_id = null where id = $1`,
      [id, `deleted-${id}`, `deleted-${id.slice(0, 8)}`]);
    res.json({ ok: true });
  }));

  app.get('/api/cities', ah(async (_req, res) => {
    const r = await q('select id, name, country from cities order by country, name');
    res.json({ cities: r.rows });
  }));

  // ---------- Lessons ----------
  const TUTOR_NAME = "coalesce(nullif(u.display_name, ''), u.username)";
  const LESSON_COLS = `l.id, l.title, l.description, l.category, l.level, l.language, l.mode, l.location,
    l.price_pi::float8 as price_pi, l.duration_min, l.active, l.created_at, l.city_id, c.name as city, c.country,
    l.tutor_id, ${TUTOR_NAME} as tutor, (u.photo is not null) as tutor_has_photo,
    coalesce((select round(avg(r.rating)::numeric, 1) from reviews r where r.lesson_id = l.id), 0)::float8 as rating,
    (select count(*) from reviews r where r.lesson_id = l.id)::int as review_count`;
  const LESSON_FROM = 'from lessons l join users u on u.id = l.tutor_id left join cities c on c.id = l.city_id';

  app.get('/api/lessons', ah(async (req, res) => {
    const where = ['l.active = true'];
    const params = [];
    const { q: search, category, mode, sort, city, radius, online } = req.query;
    if (typeof search === 'string' && search.trim()) {
      params.push('%' + search.trim().slice(0, 60).replace(/[\\%_]/g, '\\$&') + '%');
      where.push(`(l.title ilike $${params.length} or l.description ilike $${params.length} or u.skills ilike $${params.length})`);
    }
    if (typeof category === 'string' && CATEGORIES.includes(category)) {
      params.push(category); where.push(`l.category = $${params.length}`);
    }
    if (typeof mode === 'string' && MODES.includes(mode)) {
      params.push(mode); where.push(`(l.mode = $${params.length} or l.mode = 'both')`);
    }
    let distance = 'null::float8';
    let origin = null;
    if (typeof city === 'string' && /^\d{1,6}$/.test(city)) {
      const o = await q('select id, name, lat, lng from cities where id = $1', [Number(city)]);
      origin = o.rows[0] || null;
    }
    if (origin) {
      params.push(origin.lat, origin.lng);
      const la = `$${params.length - 1}`; const lo = `$${params.length}`;
      distance = `(6371 * acos(least(1, greatest(-1, sin(radians(${la})) * sin(radians(c.lat)) + cos(radians(${la})) * cos(radians(c.lat)) * cos(radians(c.lng) - radians(${lo}))))))::float8`;
      const km = Math.min(Math.max(Number(radius) || 50, 1), 2000);
      params.push(km);
      where.push(`((c.id is not null and ${distance} <= $${params.length})${online === '1' ? " or l.mode = 'online'" : ''})`);
    }
    const order = {
      price_asc: 'l.price_pi asc', price_desc: 'l.price_pi desc', rating: 'rating desc, review_count desc',
      distance: origin ? 'distance_km asc nulls last' : 'l.created_at desc',
    }[sort] || (origin ? 'distance_km asc nulls last, l.created_at desc' : 'l.created_at desc');
    const r = await q(
      `select ${LESSON_COLS}, ${distance} as distance_km ${LESSON_FROM}
       where ${where.join(' and ')} order by ${order} limit 60`, params);
    res.json({ lessons: r.rows.map((x) => ({ ...x, distance_km: x.distance_km == null ? null : Math.round(x.distance_km) })) });
  }));

  app.get('/api/lessons/:id', ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q(`select ${LESSON_COLS} ${LESSON_FROM} where l.id = $1`, [req.params.id]);
    if (!r.rows[0]) throw new HttpError(404, 'not_found');
    const rv = await q(
      `select rv.rating, rv.comment, rv.created_at, ${TUTOR_NAME.replace(/u\./g, 'lu.')} as learner
       from reviews rv join users lu on lu.id = rv.learner_id
       where rv.lesson_id = $1 order by rv.created_at desc limit 10`, [req.params.id]);
    res.json({ lesson: r.rows[0], reviews: rv.rows });
  }));

  async function readLesson(body, userId) {
    const b = body || {};
    const category = str(b.category, { min: 1, max: 40, field: 'category' });
    const mode = str(b.mode || 'online', { min: 1, max: 20, field: 'mode' });
    const level = str(b.level || 'all', { min: 1, max: 20, field: 'level' });
    if (!CATEGORIES.includes(category)) throw bad('category_invalid');
    if (!MODES.includes(mode)) throw bad('mode_invalid');
    if (!LEVELS.includes(level)) throw bad('level_invalid');
    let cityId = null;
    if (b.city_id !== '' && b.city_id != null) {
      cityId = num(b.city_id, { min: 1, max: 100000, field: 'city', integer: true });
      const c = await q('select 1 from cities where id = $1', [cityId]);
      if (!c.rows[0]) throw bad('city_invalid');
    }
    if (mode !== 'online' && !cityId) throw bad('city_required');
    return {
      title: str(b.title, { min: 3, max: 80, field: 'title' }),
      description: str(b.description, { min: 10, max: 1500, field: 'description' }),
      category, mode, level, cityId,
      language: str(b.language || 'English', { min: 1, max: 40, field: 'language' }),
      // Public text: a district or area only. The exact meeting place is shared later, privately.
      location: str(b.location, { max: 80, field: 'location' }),
      price_pi: num(b.price_pi, { min: 0.01, max: 10000, field: 'price' }),
      duration_min: num(b.duration_min, { min: 15, max: 600, field: 'duration', integer: true }),
    };
  }

  app.post('/api/lessons', requireAuth, writeLimiter, ah(async (req, res) => {
    const l = await readLesson(req.body);
    const count = await q('select count(*)::int as n from lessons where tutor_id = $1 and active = true', [req.user.id]);
    if (count.rows[0].n >= 30) throw new HttpError(409, 'lesson_limit');
    const r = await q(
      `insert into lessons (tutor_id, title, description, category, level, language, mode, location, city_id, price_pi, duration_min)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id`,
      [req.user.id, l.title, l.description, l.category, l.level, l.language, l.mode, l.location, l.cityId, l.price_pi, l.duration_min]);
    res.status(201).json({ id: r.rows[0].id });
  }));

  app.patch('/api/lessons/:id', requireAuth, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const own = await q('select id from lessons where id = $1 and tutor_id = $2', [req.params.id, req.user.id]);
    if (!own.rows[0]) throw new HttpError(404, 'not_found');
    if (req.body && typeof req.body.active === 'boolean' && Object.keys(req.body).length === 1) {
      await q('update lessons set active = $1 where id = $2', [req.body.active, req.params.id]);
      return res.json({ ok: true });
    }
    const l = await readLesson(req.body);
    // Price and duration of existing bookings are frozen in the booking row, so edits never change them.
    await q(
      `update lessons set title=$2, description=$3, category=$4, level=$5, language=$6, mode=$7, location=$8, city_id=$9, price_pi=$10, duration_min=$11
       where id = $1`,
      [req.params.id, l.title, l.description, l.category, l.level, l.language, l.mode, l.location, l.cityId, l.price_pi, l.duration_min]);
    res.json({ ok: true });
  }));

  app.get('/api/my/lessons', requireAuth, ah(async (req, res) => {
    const r = await q(
      `select ${LESSON_COLS},
         (select count(*) from bookings b where b.lesson_id = l.id and b.status in ('paid','confirmed','completed'))::int as sales
       ${LESSON_FROM} where l.tutor_id = $1 order by l.created_at desc`, [req.user.id]);
    res.json({ lessons: r.rows });
  }));

  // ---------- Tutor availability ----------
  app.get('/api/my/availability', requireAuth, ah(async (req, res) => {
    const r = await q('select weekday, start_min, end_min from availability where tutor_id = $1 order by weekday, start_min', [req.user.id]);
    res.json({ rules: r.rows });
  }));

  app.put('/api/my/availability', requireAuth, writeLimiter, ah(async (req, res) => {
    const rules = req.body && req.body.rules;
    if (!Array.isArray(rules) || rules.length > 28) throw bad('rules_invalid');
    const clean = rules.map((x) => ({
      weekday: num(x && x.weekday, { min: 0, max: 6, field: 'weekday', integer: true }),
      start_min: num(x && x.start_min, { min: 0, max: 1439, field: 'start', integer: true }),
      end_min: num(x && x.end_min, { min: 1, max: 1440, field: 'end', integer: true }),
    }));
    for (const r of clean) if (r.end_min - r.start_min < 15) throw bad('rules_invalid');
    await q('delete from availability where tutor_id = $1', [req.user.id]);
    for (const r of clean) {
      await q('insert into availability (tutor_id, weekday, start_min, end_min) values ($1,$2,$3,$4)', [req.user.id, r.weekday, r.start_min, r.end_min]);
    }
    res.json({ ok: true });
  }));

  async function tutorTz(lessonId) {
    const r = await q(
      `select coalesce(lc.tz, tc.tz, 'Africa/Porto-Novo') as tz from lessons l join users u on u.id = l.tutor_id
         left join cities lc on lc.id = l.city_id left join cities tc on tc.id = u.city_id where l.id = $1`, [lessonId]);
    return r.rows[0] ? r.rows[0].tz : 'Africa/Porto-Novo';
  }

  async function openSlots(lesson) {
    await sweep();
    const [rules, busy, tz] = await Promise.all([
      q('select weekday, start_min, end_min from availability where tutor_id = $1', [lesson.tutor_id]),
      q(`select starts_at, ends_at from bookings where tutor_id = $1 and ends_at > now()
         and status in ('pending','paid','confirmed','completed','disputed')`, [lesson.tutor_id]),
      tutorTz(lesson.id),
    ]);
    return { tz, slots: B.generateSlots({ rules: rules.rows, busy: busy.rows, durationMin: lesson.duration_min, tz }) };
  }

  app.get('/api/lessons/:id/slots', ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const lr = await q('select id, tutor_id, duration_min, active from lessons where id = $1', [req.params.id]);
    if (!lr.rows[0] || !lr.rows[0].active) throw new HttpError(404, 'not_found');
    res.json(await openSlots(lr.rows[0]));
  }));

  // ---------- Tutor profiles, favorites ----------
  app.get('/api/tutors/:id', ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const p = await q(`${PROFILE_SQL} where u.id = $1 and u.pi_uid not like 'deleted-%'`, [req.params.id]);
    if (!p.rows[0]) throw new HttpError(404, 'not_found');
    const pr = p.rows[0];
    const stats = await q(
      `select (select count(*) from bookings b where b.tutor_id = $1 and b.status = 'completed')::int as lessons_taught,
              coalesce((select round(avg(r.rating)::numeric, 1) from reviews r join lessons l on l.id = r.lesson_id where l.tutor_id = $1), 0)::float8 as rating,
              (select count(*) from reviews r join lessons l on l.id = r.lesson_id where l.tutor_id = $1)::int as review_count`, [req.params.id]);
    const lessons = await q(`select ${LESSON_COLS} ${LESSON_FROM} where l.tutor_id = $1 and l.active = true order by l.created_at desc`, [req.params.id]);
    const reviews = await q(
      `select rv.rating, rv.comment, rv.created_at, coalesce(nullif(lu.display_name, ''), lu.username) as learner, l.title
       from reviews rv join lessons l on l.id = rv.lesson_id join users lu on lu.id = rv.learner_id
       where l.tutor_id = $1 order by rv.created_at desc limit 20`, [req.params.id]);
    let favorite = false;
    const h = req.get('authorization') || '';
    const m = /^Bearer (.+)$/.exec(h);
    if (m) {
      try {
        const pl = jwt.verify(m[1], config.jwtSecret, { algorithms: ['HS256'] });
        const f = await q('select 1 from favorites where user_id = $1 and tutor_id = $2', [pl.sub, req.params.id]);
        favorite = !!f.rows[0];
      } catch { /* anonymous */ }
    }
    res.json({
      tutor: {
        id: pr.id, name: pr.display_name || pr.username, username: pr.username, bio: pr.bio, skills: pr.skills,
        city: pr.city, country: pr.country, has_photo: pr.has_photo, member_since: pr.created_at,
        pi_authenticated: true, ...stats.rows[0],
      },
      lessons: lessons.rows, reviews: reviews.rows, favorite,
    });
  }));

  app.post('/api/favorites/:tutorId', requireAuth, writeLimiter, ah(async (req, res) => {
    const t = req.params.tutorId;
    if (!UUID_RE.test(t) || t === req.user.id) throw new HttpError(404, 'not_found');
    const ex = await q('select 1 from users where id = $1', [t]);
    if (!ex.rows[0]) throw new HttpError(404, 'not_found');
    const del = await q('delete from favorites where user_id = $1 and tutor_id = $2', [req.user.id, t]);
    if (del.rowCount) return res.json({ favorite: false });
    await q('insert into favorites (user_id, tutor_id) values ($1,$2) on conflict do nothing', [req.user.id, t]);
    res.json({ favorite: true });
  }));

  app.get('/api/my/favorites', requireAuth, ah(async (req, res) => {
    const r = await q(
      `select u.id, coalesce(nullif(u.display_name, ''), u.username) as name, u.skills, (u.photo is not null) as has_photo, c.name as city
       from favorites f join users u on u.id = f.tutor_id left join cities c on c.id = u.city_id
       where f.user_id = $1 order by f.created_at desc`, [req.user.id]);
    res.json({ tutors: r.rows });
  }));

  // ---------- Bookings ----------
  const BOOKING_COLS = `b.id, b.status, b.note, b.price_pi::float8 as price_pi, b.starts_at, b.ends_at, b.created_at, b.paid_at,
    b.confirmed_at, b.completed_at, b.payout_status, b.payout_pi::float8 as payout_pi, b.refund_status, b.refund_pi::float8 as refund_pi,
    b.cancel_reason, case when b.status in ('confirmed','completed','disputed') then b.meeting_info else '' end as meeting_info,
    l.id as lesson_id, l.title, l.duration_min, l.mode, l.location, c.name as city`;
  const BOOKING_FROM = 'from bookings b join lessons l on l.id = b.lesson_id left join cities c on c.id = l.city_id';

  app.post('/api/bookings', requireAuth, writeLimiter, ah(async (req, res) => {
    const { lessonId, startsAt } = req.body || {};
    if (typeof lessonId !== 'string' || !UUID_RE.test(lessonId)) throw bad('lesson_invalid');
    if (typeof startsAt !== 'string' || Number.isNaN(Date.parse(startsAt))) throw bad('slot_invalid');
    const note = str(req.body.note, { max: 300, field: 'note' });
    const lr = await q('select id, tutor_id, price_pi, duration_min, active from lessons where id = $1', [lessonId]);
    const lesson = lr.rows[0];
    if (!lesson || !lesson.active) throw new HttpError(404, 'lesson_unavailable');
    if (lesson.tutor_id === req.user.id) throw new HttpError(409, 'own_lesson');
    // Changing the slot: drop this learner's previous unpaid hold for the same lesson first.
    await q(`update bookings set status = 'cancelled', cancel_reason = 'replaced'
             where lesson_id = $1 and learner_id = $2 and status = 'pending' and pi_payment_id is null`, [lessonId, req.user.id]);
    // The server alone decides which slots exist: the requested start must be one of the open slots.
    const { slots } = await openSlots(lesson);
    const want = new Date(startsAt).toISOString();
    const slot = slots.find((s) => s.starts_at === want);
    if (!slot) throw new HttpError(409, 'slot_unavailable');
    let id;
    try {
      const ins = await q(
        `insert into bookings (lesson_id, learner_id, tutor_id, price_pi, starts_at, ends_at, note, hold_expires_at)
         values ($1,$2,$3,$4,$5,$6,$7, now() + ($8 || ' milliseconds')::interval) returning id`,
        [lessonId, req.user.id, lesson.tutor_id, lesson.price_pi, slot.starts_at, slot.ends_at, note, String(B.HOLD_MS)]);
      id = ins.rows[0].id;
    } catch (e) {
      if (e && e.code === '23P01') throw new HttpError(409, 'slot_unavailable');
      throw e;
    }
    await audit(id, 'created', 'learner', 'Slot reserved for 15 minutes');
    const b = await q(`select ${BOOKING_COLS} ${BOOKING_FROM} where b.id = $1`, [id]);
    res.status(201).json({ booking: b.rows[0] });
  }));

  const VISIBLE = "(b.status <> 'pending' or b.pi_payment_id is not null or b.created_at > now() - interval '1 day')";

  app.get('/api/my/bookings', requireAuth, ah(async (req, res) => {
    await sweep();
    const r = await q(
      `select ${BOOKING_COLS}, b.tutor_id, ${TUTOR_NAME} as tutor,
         exists(select 1 from reviews rv where rv.booking_id = b.id) as reviewed
       ${BOOKING_FROM} join users u on u.id = b.tutor_id
       where b.learner_id = $1 and ${VISIBLE} order by b.starts_at desc limit 100`, [req.user.id]);
    res.json({ bookings: r.rows });
  }));

  app.get('/api/my/sales', requireAuth, ah(async (req, res) => {
    await sweep();
    const r = await q(
      `select ${BOOKING_COLS}, coalesce(nullif(u.display_name, ''), u.username) as learner
       ${BOOKING_FROM} join users u on u.id = b.learner_id
       where b.tutor_id = $1 and b.status <> 'pending' order by b.starts_at desc limit 100`, [req.user.id]);
    const totals = await q(
      `select coalesce(sum(price_pi) filter (where status = 'completed'), 0)::float8 as earned,
              coalesce(sum(price_pi) filter (where status in ('paid','confirmed')), 0)::float8 as in_progress,
              coalesce(sum(payout_pi) filter (where payout_status = 'pending'), 0)::float8 as awaiting_payout,
              coalesce(sum(payout_pi) filter (where payout_status = 'paid'), 0)::float8 as paid_out
       from bookings where tutor_id = $1`, [req.user.id]);
    res.json({ sales: r.rows, totals: totals.rows[0] });
  }));

  app.get('/api/my/history', requireAuth, ah(async (req, res) => {
    await sweep();
    const r = await q(
      `select ${BOOKING_COLS}, b.tutor_id, ${TUTOR_NAME} as tutor, rv.rating, rv.comment
       ${BOOKING_FROM} join users u on u.id = b.tutor_id left join reviews rv on rv.booking_id = b.id
       where b.learner_id = $1 and b.status in ('completed','refunded','cancelled','disputed') and b.paid_at is not null
       order by b.starts_at desc limit 200`, [req.user.id]);
    const t = await q(
      `select coalesce(sum(price_pi) filter (where status in ('paid','confirmed','completed','disputed')), 0)::float8 as spent_pi,
              coalesce(sum(refund_pi) filter (where refund_status = 'paid'), 0)::float8 as refunded_pi,
              count(*) filter (where status = 'completed')::int as lessons_done,
              count(*) filter (where status in ('paid','confirmed'))::int as lessons_upcoming
       from bookings where learner_id = $1`, [req.user.id]);
    const rv = await q('select count(*)::int as n from reviews where learner_id = $1', [req.user.id]);
    res.json({ history: r.rows, totals: { ...t.rows[0], reviews: rv.rows[0].n } });
  }));

  // One booking with its full timeline. Only the two parties can read it.
  app.get('/api/bookings/:id', requireAuth, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    await sweep();
    const r = await q(
      `select ${BOOKING_COLS}, b.learner_id, b.tutor_id, ${TUTOR_NAME} as tutor, coalesce(nullif(lu.display_name, ''), lu.username) as learner,
         exists(select 1 from reviews rv where rv.booking_id = b.id) as reviewed
       ${BOOKING_FROM} join users u on u.id = b.tutor_id join users lu on lu.id = b.learner_id
       where b.id = $1 and (b.learner_id = $2 or b.tutor_id = $2)`, [req.params.id, req.user.id]);
    const b = r.rows[0];
    if (!b) throw new HttpError(404, 'not_found');
    const ev = await q('select kind, actor, detail, created_at from booking_events where booking_id = $1 order by id', [b.id]);
    const d = await q('select id, reason, status, outcome, admin_note, created_at from disputes where booking_id = $1 order by created_at desc limit 1', [b.id]);
    res.json({ booking: b, role: b.learner_id === req.user.id ? 'learner' : 'tutor', events: ev.rows, dispute: d.rows[0] || null });
  }));

  async function loadBooking(req, role) {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const col = role === 'tutor' ? 'tutor_id' : 'learner_id';
    const r = await q(`select * from bookings where id = $1 and ${col} = $2`, [req.params.id, req.user.id]);
    if (!r.rows[0]) throw new HttpError(404, 'not_found');
    return r.rows[0];
  }

  // Moves a paid booking to cancelled and queues the refund (and any teacher share).
  async function cancelPaid(b, { refund, payout, reason, actor }) {
    const refundPi = B.round7(Number(b.price_pi) * refund);
    const payoutPi = B.round7(Number(b.price_pi) * payout);
    const r = await q(
      `update bookings set status = 'cancelled', cancel_reason = $2, refund_pi = $3, refund_status = $4, payout_pi = $5, payout_status = $6
       where id = $1 and status in ('paid','confirmed') returning id`,
      [b.id, reason, refundPi, refundPi > 0 ? 'pending' : 'none', payoutPi, payoutPi > 0 ? 'pending' : 'none']);
    if (!r.rowCount) throw new HttpError(409, 'cannot_cancel');
    await audit(b.id, 'cancelled', actor, `${reason}; refund ${refundPi} Pi${payoutPi > 0 ? `, teacher share ${payoutPi} Pi` : ''}`);
    return { refund_pi: refundPi, payout_pi: payoutPi };
  }

  app.post('/api/bookings/:id/cancel', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = await loadBooking(req, 'learner');
    const pol = B.learnerCancelPolicy({ status: b.status, startsAt: b.starts_at });
    if (!pol) throw new HttpError(409, 'cannot_cancel');
    if (!pol.paid) {
      if (b.pi_payment_id) throw new HttpError(409, 'cannot_cancel');
      const u = await q("update bookings set status = 'cancelled', cancel_reason = 'learner_unpaid' where id = $1 and status = 'pending'", [b.id]);
      if (!u.rowCount) throw new HttpError(409, 'cannot_cancel');
      await audit(b.id, 'cancelled', 'learner', 'Cancelled before payment');
      return res.json({ ok: true, refund_pi: 0, payout_pi: 0 });
    }
    const out = await cancelPaid(b, { ...pol, reason: pol.refund === 1 ? 'learner_full_refund' : 'learner_late_cancel', actor: 'learner' });
    res.json({ ok: true, ...out });
  }));

  // Teacher accepts a paid booking and shares the private meeting info (link or exact place).
  app.post('/api/bookings/:id/confirm', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = await loadBooking(req, 'tutor');
    if (b.status === 'confirmed') return res.json({ ok: true });
    if (b.status !== 'paid') throw new HttpError(409, 'not_paid');
    const info = str(req.body && req.body.meetingInfo, { min: 3, max: 300, field: 'meeting_info' });
    const u = await q("update bookings set status = 'confirmed', confirmed_at = now(), meeting_info = $2 where id = $1 and status = 'paid'", [b.id, info]);
    if (!u.rowCount) throw new HttpError(409, 'not_paid');
    await audit(b.id, 'confirmed', 'teacher', 'Teacher confirmed the lesson and shared the meeting details');
    res.json({ ok: true });
  }));

  // Teacher declines (paid) or cancels (confirmed): the learner is always refunded in full.
  app.post('/api/bookings/:id/decline', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = await loadBooking(req, 'tutor');
    if (!['paid', 'confirmed'].includes(b.status)) throw new HttpError(409, 'cannot_cancel');
    const out = await cancelPaid(b, { refund: 1, payout: 0, reason: b.status === 'paid' ? 'teacher_declined' : 'teacher_cancelled', actor: 'teacher' });
    res.json({ ok: true, ...out });
  }));

  // The learner confirms the lesson took place; this queues the payout to the teacher.
  app.post('/api/bookings/:id/complete', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = await loadBooking(req, 'learner');
    if (b.status === 'completed') return res.json({ ok: true });
    if (b.status !== 'confirmed') throw new HttpError(409, 'not_confirmed');
    // TESTNET: ALLOW_EARLY_COMPLETE=1 lets testers confirm before the lesson time. Off by default.
    if (!config.allowEarlyComplete && new Date(b.starts_at).getTime() > Date.now()) throw new HttpError(409, 'too_early');
    const u = await q(
      `update bookings set status = 'completed', completed_at = now(), payout_pi = price_pi, payout_status = 'pending'
       where id = $1 and status = 'confirmed'`, [b.id]);
    if (!u.rowCount) throw new HttpError(409, 'not_confirmed');
    await audit(b.id, 'completed', 'learner', 'Learner confirmed the lesson took place; payout queued');
    res.json({ ok: true });
  }));

  app.post('/api/bookings/:id/dispute', requireAuth, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q('select * from bookings where id = $1 and (learner_id = $2 or tutor_id = $2)', [req.params.id, req.user.id]);
    const b = r.rows[0];
    if (!b) throw new HttpError(404, 'not_found');
    const reason = str(req.body && req.body.reason, { min: 5, max: 800, field: 'reason' });
    const now = Date.now();
    const okState = b.status === 'confirmed' || (b.status === 'completed' && b.payout_status === 'pending');
    if (!okState || new Date(b.starts_at).getTime() > now || now > new Date(b.ends_at).getTime() + B.DISPUTE_WINDOW_MS) {
      throw new HttpError(409, 'cannot_dispute');
    }
    const u = await q(
      `update bookings set status = 'disputed', payout_status = 'none', payout_pi = 0
       where id = $1 and (status = 'confirmed' or (status = 'completed' and payout_status = 'pending'))`, [b.id]);
    if (!u.rowCount) throw new HttpError(409, 'cannot_dispute');
    await q('insert into disputes (booking_id, opened_by, reason) values ($1,$2,$3)', [b.id, req.user.id, reason]);
    await audit(b.id, 'disputed', b.learner_id === req.user.id ? 'learner' : 'teacher', reason);
    res.status(201).json({ ok: true });
  }));

  app.post('/api/reviews', requireAuth, writeLimiter, ah(async (req, res) => {
    const bookingId = req.body && req.body.bookingId;
    if (typeof bookingId !== 'string' || !UUID_RE.test(bookingId)) throw bad('booking_invalid');
    const rating = num(req.body.rating, { min: 1, max: 5, field: 'rating', integer: true });
    const comment = str(req.body.comment, { max: 600, field: 'comment' });
    const br = await q('select id, lesson_id, status from bookings where id = $1 and learner_id = $2', [bookingId, req.user.id]);
    const b = br.rows[0];
    if (!b) throw new HttpError(404, 'not_found');
    if (b.status !== 'completed') throw new HttpError(409, 'not_completed');
    const ex = await q('select 1 from reviews where booking_id = $1', [bookingId]);
    if (ex.rows[0]) throw new HttpError(409, 'already_reviewed');
    await q('insert into reviews (booking_id, lesson_id, learner_id, rating, comment) values ($1,$2,$3,$4,$5)',
      [bookingId, b.lesson_id, req.user.id, rating, comment]);
    res.status(201).json({ ok: true });
  }));

  // ---------- Time-based transitions (run lazily and on a timer) ----------
  // 1) unpaid holds expire; 2) a teacher who does not confirm in 24 h is replaced by a full refund;
  // 3) a confirmed lesson with no objection for 48 h after it ended is completed and paid out.
  async function sweep() {
    const a = await q(
      `update bookings set status = 'cancelled', cancel_reason = 'hold_expired'
       where status = 'pending' and hold_expires_at < now() returning id`);
    for (const x of a.rows) await audit(x.id, 'cancelled', 'system', 'Unpaid slot hold expired');
    const d = await q(
      `update bookings set status = 'cancelled', cancel_reason = 'teacher_no_response', refund_pi = price_pi, refund_status = 'pending'
       where status = 'paid' and (paid_at < now() - ($1 || ' milliseconds')::interval or starts_at < now()) returning id`, [String(B.CONFIRM_WINDOW_MS)]);
    for (const x of d.rows) await audit(x.id, 'cancelled', 'system', 'Teacher did not confirm in time; full refund queued');
    const c = await q(
      `update bookings set status = 'completed', completed_at = now(), payout_pi = price_pi, payout_status = 'pending'
       where status = 'confirmed' and ends_at < now() - ($1 || ' milliseconds')::interval returning id`, [String(B.AUTO_COMPLETE_MS)]);
    for (const x of c.rows) await audit(x.id, 'completed', 'system', 'No objection for 48 h after the lesson; payout queued');
    return a.rowCount + d.rowCount + c.rowCount;
  }
  app.sweep = sweep;

  // ---------- Learning requests (community board) ----------
  app.get('/api/requests', ah(async (_req, res) => {
    const r = await q(
      `select r.id, r.title, r.description, r.category, r.budget_pi::float8 as budget_pi, r.created_at, u.username as author
       from requests r join users u on u.id = r.user_id where r.status = 'open'
       order by r.created_at desc limit 60`);
    res.json({ requests: r.rows });
  }));

  app.post('/api/requests', requireAuth, writeLimiter, ah(async (req, res) => {
    const b = req.body || {};
    const category = str(b.category, { min: 1, max: 40, field: 'category' });
    if (!CATEGORIES.includes(category)) throw bad('category_invalid');
    const title = str(b.title, { min: 3, max: 80, field: 'title' });
    const description = str(b.description, { max: 800, field: 'description' });
    const budget = b.budget_pi === '' || b.budget_pi == null ? null : num(b.budget_pi, { min: 0.01, max: 10000, field: 'budget' });
    const count = await q("select count(*)::int as n from requests where user_id = $1 and status = 'open'", [req.user.id]);
    if (count.rows[0].n >= 10) throw new HttpError(409, 'request_limit');
    const r = await q(
      'insert into requests (user_id, title, description, category, budget_pi) values ($1,$2,$3,$4,$5) returning id',
      [req.user.id, title, description, category, budget]);
    res.status(201).json({ id: r.rows[0].id });
  }));

  app.post('/api/requests/:id/close', requireAuth, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q("update requests set status = 'closed' where id = $1 and user_id = $2", [req.params.id, req.user.id]);
    if (!r.rowCount) throw new HttpError(404, 'not_found');
    res.json({ ok: true });
  }));

  // ---------- Pi payments (user -> app) ----------
  // The server owns every decision: amount, ownership and state are checked against the booking and Pi itself.
  function checkPayment(p, booking, user) {
    if (!p || p.user_uid !== user.pi_uid) throw new HttpError(403, 'payment_user_mismatch');
    if (!p.metadata || p.metadata.bookingId !== booking.id) throw new HttpError(409, 'payment_booking_mismatch');
    if (!sameAmount(p.amount, booking.price_pi)) throw new HttpError(409, 'payment_amount_mismatch');
    if (p.status && (p.status.cancelled || p.status.user_cancelled)) throw new HttpError(409, 'payment_cancelled');
  }

  app.post('/api/payments/approve', requireAuth, writeLimiter, ah(async (req, res) => {
    const { paymentId, bookingId } = req.body || {};
    if (typeof paymentId !== 'string' || !PAYMENT_ID_RE.test(paymentId)) throw bad('payment_invalid');
    if (typeof bookingId !== 'string' || !UUID_RE.test(bookingId)) throw bad('booking_invalid');
    await sweep();
    const br = await q('select * from bookings where id = $1 and learner_id = $2', [bookingId, req.user.id]);
    const booking = br.rows[0];
    if (!booking) throw new HttpError(404, 'not_found');
    if (booking.status !== 'pending') throw new HttpError(409, 'booking_not_pending');
    const lr = await q('select active from lessons where id = $1', [booking.lesson_id]);
    if (!lr.rows[0] || !lr.rows[0].active) throw new HttpError(409, 'lesson_unavailable');
    if (new Date(booking.starts_at).getTime() < Date.now()) throw new HttpError(409, 'slot_unavailable');
    const p = await pi.getPayment(paymentId);
    checkPayment(p, booking, req.user);
    // Bind the payment and extend the hold so the slot stays ours while Pi processes it.
    const bind = await q(
      `update bookings set pi_payment_id = $1, hold_expires_at = now() + ($3 || ' milliseconds')::interval
       where id = $2 and status = 'pending' and (pi_payment_id is null or pi_payment_id = $1)`, [paymentId, booking.id, String(B.PAID_HOLD_MS)]);
    if (!bind.rowCount) throw new HttpError(409, 'booking_already_has_payment');
    if (!(p.status && p.status.developer_approved)) await pi.approve(paymentId);
    res.json({ ok: true });
  }));

  async function finishPayment(paymentId, user, clientTxid) {
    const br = await q('select * from bookings where pi_payment_id = $1 and learner_id = $2', [paymentId, user.id]);
    const booking = br.rows[0];
    if (!booking) throw new HttpError(404, 'not_found');
    if (PAID_STATES.includes(booking.status)) return { already: true };
    const p = await pi.getPayment(paymentId);
    checkPayment(p, booking, user);
    if (!(p.status && p.status.developer_approved)) throw new HttpError(409, 'payment_not_approved');
    const txid = (p.transaction && p.transaction.txid) || clientTxid;
    if (typeof txid !== 'string' || !TXID_RE.test(txid)) throw bad('txid_invalid');
    if (!(p.status && p.status.developer_completed)) await pi.complete(paymentId, txid);
    // Normal case: pending -> paid. If the hold had expired meanwhile the slot may be gone: then refund.
    try {
      const u = await q(
        `update bookings set status = 'paid', txid = $2, paid_at = now(), cancel_reason = '', hold_expires_at = null
         where id = $1 and status in ('pending','cancelled') and refund_status = 'none' returning id`, [booking.id, txid]);
      if (u.rowCount) {
        await audit(booking.id, 'paid', 'learner', `Payment of ${booking.price_pi} Pi received`);
      } else {
        // Nothing was updated: never answer "ok" silently. Re-read the booking to know why.
        const again = await q('select status, refund_status from bookings where id = $1', [booking.id]);
        const now = again.rows[0];
        if (now && PAID_STATES.includes(now.status)) return { already: true };
        console.error('payment_completed_but_booking_not_updated', JSON.stringify({
          booking: booking.id, status: now ? now.status : null, refund_status: now ? now.refund_status : null,
        }));
        throw new HttpError(409, 'payment_booking_not_updated');
      }
    } catch (e) {
      if (e instanceof HttpError) throw e;
      if (!e || e.code !== '23P01') throw e;
      await q(
        `update bookings set status = 'cancelled', txid = $2, paid_at = now(), cancel_reason = 'slot_lost', refund_pi = price_pi, refund_status = 'pending'
         where id = $1`, [booking.id, txid]);
      await audit(booking.id, 'cancelled', 'system', 'Slot was no longer available after payment; full refund queued');
      return { already: false, slotLost: true };
    }
    return { already: false };
  }

  app.post('/api/payments/complete', requireAuth, writeLimiter, ah(async (req, res) => {
    const { paymentId, txid } = req.body || {};
    if (typeof paymentId !== 'string' || !PAYMENT_ID_RE.test(paymentId)) throw bad('payment_invalid');
    const r = await finishPayment(paymentId, req.user, txid);
    res.json({ ok: true, already: r.already, slot_lost: !!r.slotLost });
  }));

  // Called when Pi reports an unfinished payment on sign-in. Never trusts the client copy of the payment.
  app.post('/api/payments/incomplete', requireAuth, writeLimiter, ah(async (req, res) => {
    const id = req.body && req.body.payment && req.body.payment.identifier;
    if (typeof id !== 'string' || !PAYMENT_ID_RE.test(id)) throw bad('payment_invalid');
    const p = await pi.getPayment(id);
    if (!p || p.user_uid !== req.user.pi_uid) throw new HttpError(403, 'payment_user_mismatch');
    const academyResult = await academy.handleIncomplete(id, req.user, p);
    if (academyResult) return res.json(academyResult);
    const approved = !!(p.status && p.status.developer_approved);
    const done = !!(p.status && p.status.developer_completed);
    const txid = p.transaction && p.transaction.txid;
    if (txid && (approved || done)) {
      const br = await q('select id, learner_id from bookings where pi_payment_id = $1', [id]);
      if (!br.rows[0] || br.rows[0].learner_id !== req.user.id) throw new HttpError(404, 'not_found');
      await finishPayment(id, req.user, txid);
      return res.json({ ok: true, resolved: 'completed' });
    }
    if (!(p.status && (p.status.cancelled || p.status.user_cancelled))) {
      try { await pi.cancel(id); } catch { /* Pi may refuse if the payment moved on; the next sign-in retries */ }
    }
    // Free the slot: the unfinished payment is gone, so the booking can expire normally.
    await q("update bookings set pi_payment_id = null, hold_expires_at = now() where pi_payment_id = $1 and status = 'pending'", [id]);
    res.json({ ok: true, resolved: 'cancelled' });
  }));

  // The learner closed the Pi payment window: release the hold immediately.
  app.post('/api/payments/abandon', requireAuth, writeLimiter, ah(async (req, res) => {
    const id = req.body && req.body.bookingId;
    if (typeof id !== 'string' || !UUID_RE.test(id)) throw bad('booking_invalid');
    await q(
      `update bookings set status = 'cancelled', cancel_reason = 'payment_abandoned'
       where id = $1 and learner_id = $2 and status = 'pending' and txid is null`, [id, req.user.id]);
    res.json({ ok: true });
  }));

  // ---------- Admin: payout / refund / dispute queues (manual until Pi allows app-to-user payments) ----------
  const requireAdmin = (req, _res, next) => (isAdmin(req.user) ? next() : next(new HttpError(403, 'forbidden')));

  app.get('/api/admin/queue', requireAuth, requireAdmin, ah(async (_req, res) => {
    await sweep();
    const row = `b.id, b.price_pi::float8 as price_pi, b.starts_at, l.title, t.username as tutor, lu.username as learner`;
    const from = 'from bookings b join lessons l on l.id = b.lesson_id join users t on t.id = b.tutor_id join users lu on lu.id = b.learner_id';
    const payouts = await q(`select ${row}, b.payout_pi::float8 as amount, b.completed_at ${from} where b.payout_status = 'pending' order by b.starts_at limit 200`);
    const refunds = await q(`select ${row}, b.refund_pi::float8 as amount, b.cancel_reason ${from} where b.refund_status = 'pending' order by b.starts_at limit 200`);
    const disputes = await q(
      `select d.id as dispute_id, d.reason, d.created_at as opened_at, ${row}, ou.username as opened_by
       ${from} join disputes d on d.booking_id = b.id and d.status = 'open' join users ou on ou.id = d.opened_by order by d.created_at limit 200`);
    res.json({ payouts: payouts.rows, refunds: refunds.rows, disputes: disputes.rows });
  }));

  const readTxid = (req) => (req.body && req.body.txid ? str(req.body.txid, { max: 200, field: 'txid' }) : null);

  app.post('/api/admin/bookings/:id/payout-paid', requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q(`update bookings set payout_status = 'paid', payout_txid = $2 where id = $1 and payout_status = 'pending' returning id`, [req.params.id, readTxid(req)]);
    if (!r.rowCount) throw new HttpError(404, 'not_found');
    await audit(req.params.id, 'payout_paid', 'admin', 'Teacher paid');
    res.json({ ok: true });
  }));

  app.post('/api/admin/bookings/:id/refund-paid', requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q(
      `update bookings set refund_status = 'paid', refund_txid = $2, status = case when status = 'cancelled' then 'refunded' else status end
       where id = $1 and refund_status = 'pending' returning id`, [req.params.id, readTxid(req)]);
    if (!r.rowCount) throw new HttpError(404, 'not_found');
    await audit(req.params.id, 'refund_paid', 'admin', 'Learner refunded');
    res.json({ ok: true });
  }));

  app.post('/api/admin/disputes/:id/resolve', requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const outcome = req.body && req.body.outcome;
    if (!['refund', 'pay_tutor'].includes(outcome)) throw bad('outcome_invalid');
    const note = str(req.body.note, { max: 500, field: 'note' });
    const d = await q("update disputes set status = 'resolved', outcome = $2, admin_note = $3, resolved_at = now() where id = $1 and status = 'open' returning booking_id", [req.params.id, outcome, note]);
    if (!d.rows[0]) throw new HttpError(404, 'not_found');
    const id = d.rows[0].booking_id;
    if (outcome === 'refund') {
      await q("update bookings set status = 'cancelled', cancel_reason = 'dispute_refund', refund_pi = price_pi, refund_status = 'pending' where id = $1", [id]);
    } else {
      await q("update bookings set status = 'completed', completed_at = coalesce(completed_at, now()), payout_pi = price_pi, payout_status = 'pending' where id = $1", [id]);
    }
    await audit(id, 'dispute_resolved', 'admin', `${outcome === 'refund' ? 'Learner refunded' : 'Teacher paid'}${note ? ': ' + note : ''}`);
    res.json({ ok: true });
  }));

  // ---------- Academy (AI tutor) ----------
  mountConsent({ app, q, requireAuth, writeLimiter, ah, HttpError });
  academy = mountAcademy({ app, q, requireAuth, writeLimiter, ah, HttpError, bad, str, num, pi, claude, isAdmin, UUID_RE, PAYMENT_ID_RE, TXID_RE, sameAmount });
  if (network === 'testnet') {
    mountTestModule({ app, q, requireAuth, writeLimiter, ah, HttpError, bad, isAdmin, metrics, version: APP_VERSION });
    testReceiveOn = mountTestReceive({ app, q, db, requireAuth, writeLimiter, ah, HttpError, isAdmin, pi, env: config.env || process.env, sender: config.a2uSender }).enabled;
  }
  app.academyIdle = academy.idle;
  app.academyTick = academy.tick;

  // Smaller transfers on slow phone networks (skipped silently if the package is not installed).
  try { app.use(require('compression')()); } catch { /* optional */ }
  // ---------- Pi domain verification + static site ----------
  app.get('/validation-key.txt', (_req, res) => {
    const key = String(config.validationKey || '').replace(/\s+/g, '');
    if (!key) return res.status(404).type('text/plain').send('Not found');
    res.type('text/plain').send(key);
  });

  const publicDir = path.join(__dirname, '..', 'public');
  app.use(express.static(publicDir, { extensions: ['html'], maxAge: '5m', setHeaders: (res, f) => { if (/\.(jpe?g|png|svg|woff2?)$/i.test(f)) res.setHeader('Cache-Control', 'public, max-age=604800'); else if (/\.(js|css|html)$/i.test(f)) res.setHeader('Cache-Control', 'no-cache'); } }));
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'not_found')));
  app.get('*', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.code });
    if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'bad_json' });
    if (err && err.message === 'pi_api_error') {
      return res.status(502).json({ error: 'pi_unavailable', pi_status: err.status });
    }
    console.error('unhandled', err && err.message);
    res.status(500).json({ error: 'server_error' });
  });

  return app;
}

module.exports = { createApp, CATEGORIES };
