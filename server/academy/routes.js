'use strict';
const { COURSES, COURSE_BY_ID, DOMAINS, publicCourse, voiceFor } = require('./catalog');
const { zonedToUtc, localParts } = require('../booking');
const tutor = require('./tutor');
const metrics = require('./metrics');

// Course subscriptions: ONE payment in Pi for the whole period. Prices are for the Testnet and easy to change here.
// The same course is spread over the period: the shorter the plan, the denser and the dearer per day.
const DEFAULT_PLANS = [
  { id: 'intensive', style: 'intensive', days: 14, price_pi: 2, daily_cap: 150 },
  { id: 'steady', style: 'steady', days: 30, price_pi: 3, daily_cap: 100 },
  { id: 'relaxed', style: 'relaxed', days: 90, price_pi: 6, daily_cap: 50 },
];
const PLANS = DEFAULT_PLANS; // exported for tests: the defaults; live values come from academy_settings (see getPlans)
const IMAGE_KEYS = ['languages', 'math-science', 'technology', 'business', 'arts-music', 'trades', 'exam-prep', 'kids-school', 'health', 'teaching', 'other'];
const IMAGE_MAX = 1_500_000; // bytes, after the browser has resized the picture
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const COST = { chat: 1, quiz: 2 }; // counted against the daily message cap
const PASS_PERCENT = 70;

/**
 * Mounts the Academy API under /api/academy.
 * ctx comes from createApp: { app, q, requireAuth, writeLimiter, ah, HttpError, bad, str, num, pi, claude, isAdmin,
 *   UUID_RE, PAYMENT_ID_RE, TXID_RE, sameAmount }
 */
function mountAcademy(ctx) {
  const { app, q, requireAuth, writeLimiter, ah, HttpError, bad, str, num, pi, claude, isAdmin, UUID_RE, PAYMENT_ID_RE, TXID_RE, sameAmount } = ctx;
  const pending = new Set();
  const matJobs = new Map(); // in-flight material generation (dedupe) // background jobs (memory refresh), awaited in tests
  const P = '/api/academy';

  // ---------------------------------------------------------------- Owner settings (prices, tutor instructions, teacher names)
  let settingsCache = null; let settingsAt = 0;
  const loadSettings = async () => {
    if (settingsCache && Date.now() - settingsAt < 10_000) return settingsCache;
    const out = {};
    try { for (const row of (await q('select key, value from academy_settings')).rows) out[row.key] = row.value; } catch { /* table missing: defaults */ }
    settingsCache = out; settingsAt = Date.now();
    return out;
  };
  const dropSettingsCache = () => { settingsCache = null; };
  const planList = (st) => DEFAULT_PLANS.map((d) => { const o = (st.plans && st.plans[d.id]) || {}; return { ...d, price_pi: o.price_pi != null ? o.price_pi : d.price_pi, days: o.days != null ? o.days : d.days, daily_cap: o.daily_cap != null ? o.daily_cap : d.daily_cap }; });
  const getPlans = async () => planList(await loadSettings());
  const teacherOf = (course, st) => ((st.teachers && st.teachers[course.domain]) || course.teacher || 'Florent');
  const pub = (course, withUnits, st) => ({ ...publicCourse(course, withUnits), teacher: teacherOf(course, st) });
  const ownerExtra = (course, st) => {
    const ai = st.ai || {};
    return [ai.global, ai.domains && ai.domains[course.domain]].map((x) => String(x || '').trim()).filter(Boolean).join('\n');
  };
  const requireAdmin = (req, _res, next) => (isAdmin(req.user) ? next() : next(new HttpError(403, 'forbidden')));
  const needAi = (_req, _res, next) => (claude && claude.configured ? next() : next(new HttpError(503, 'ai_not_configured')));

  // Protects the shared AI quota from one learner's bursts (in memory, one instance): at most `max` calls per minute per user and kind.
  const bursts = new Map();
  const burst = (userId, kind, max) => {
    const k = kind + ':' + userId; const now = Date.now();
    const arr = (bursts.get(k) || []).filter((t) => t > now - 60_000);
    if (arr.length >= max) { bursts.set(k, arr); throw new HttpError(429, 'rate_limited'); }
    arr.push(now); bursts.set(k, arr);
    if (bursts.size > 5000) for (const [kk, v] of bursts) if (!v.length || v[v.length - 1] < now - 60_000) bursts.delete(kk);
  };

  const DAY_MS = 86400_000;
  const nowMs = () => Date.now();
  // payment log lines carry a step name, a status and a Pi error code only (never a key, token or payment content)
  const payLog = (action, status, code) => console.log(`academy-pay ${action} ${status} ${code || '-'}`);
  const piStep = async (action, fn) => { try { const r = await fn(); payLog(action, 'ok', '-'); return r; } catch (e) { payLog(action, 'error', (e && (e.code || e.status)) || 'unknown'); throw e; } };

  // ---- subscriptions & daily cap
  const activeSub = async (enrollmentId, at = new Date()) => (await q(
    "select * from ai_subscriptions where enrollment_id = $1 and status = 'paid' and starts_at <= $2 and ends_at > $2 order by ends_at desc limit 1", [enrollmentId, at])).rows[0] || null;
  const dayKey = (tz) => { const p = localParts(nowMs(), tz); return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`; };
  const usedToday = async (e) => {
    const r = await q('select used from ai_usage where enrollment_id = $1 and day = $2', [e.id, dayKey(e.tz)]);
    return r.rows[0] ? r.rows[0].used : 0;
  };
  // Atomic daily cap: the counter can never pass the plan's limit, even with concurrent requests.
  const spend = async (e, sub, n) => {
    const r = await q(
      `insert into ai_usage (enrollment_id, day, used) values ($1,$2,$3)
       on conflict (enrollment_id, day) do update set used = ai_usage.used + $3 where ai_usage.used + $3 <= $4 returning used`,
      [e.id, dayKey(e.tz), n, sub.daily_cap]);
    if (!r.rowCount) throw new HttpError(429, 'daily_limit');
    return r.rows[0].used;
  };
  const refund = (e, n) => q('update ai_usage set used = greatest(used - $3, 0) where enrollment_id = $1 and day = $2', [e.id, dayKey(e.tz), n]).catch(() => {});
  async function requireAccess(e) {
    const sub = await activeSub(e.id);
    if (!sub) throw new HttpError(402, 'no_subscription');
    return sub;
  }

  // ---- pacing: the same course spread over the plan's days
  function paceOf(e, sub, course, masteredCount) {
    const total = course.units.length;
    const start = localParts(new Date(sub.starts_at).getTime(), e.tz);
    const today = localParts(nowMs(), e.tz);
    const dayIdx = Math.max(0, Math.round((Date.UTC(today.y, today.m - 1, today.d) - Date.UTC(start.y, start.m - 1, start.d)) / DAY_MS));
    const day = Math.min(dayIdx + 1, sub.days);
    const expected = Math.min(total, Math.floor((day * total) / sub.days));
    const status = masteredCount >= total ? 'done' : masteredCount > expected ? 'ahead' : masteredCount === expected ? 'on_track' : 'behind';
    return { day, days: sub.days, total, mastered: masteredCount, expected, status };
  }
  // next local wall-clock occurrence of `minutes` strictly after `after`
  function nextDue(after, tz, minutes) {
    const base = localParts(after, tz);
    for (let i = 0; i <= 2; i += 1) {
      const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + i));
      const t = zonedToUtc(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), minutes, tz);
      if (t > after) return new Date(t);
    }
    return new Date(after + DAY_MS);
  }

  // ---- three daily lesson periods: one lesson per day, in the morning OR the afternoon OR the evening
  const PERIODS = { morning: [0, 719], afternoon: [720, 1079], evening: [1080, 1439] };
  const WINDOW_MIN = 120; // a period starts at the hour the learner chose and stays open this long (never past its own period)
  const REMIND_BEFORE_MIN = 10;
  const slotWindows = (e) => {
    const sl = e.sched_slots; if (!sl || typeof sl !== 'object') return [];
    return Object.keys(PERIODS).filter((k) => Number.isInteger(sl[k])).map((k) => ({ key: k, start: sl[k], end: Math.min(sl[k] + WINDOW_MIN, PERIODS[k][1] + 1) }));
  };
  const localMinutes = (ms, tz) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return (+p.hour) * 60 + (+p.minute);
  };
  const dayStr = (ms, tz) => { const p = localParts(ms, tz); return `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`; };
  // Which days did the learner come in one of the chosen periods? The first lesson message of a day inside a period "takes" it and cancels the others.
  async function attendanceOf(e, sub) {
    const windows = slotWindows(e); if (!windows.length) return null;
    const startMs = new Date(sub.starts_at).getTime();
    const rows = (await q("select created_at from ai_messages where enrollment_id = $1 and role = 'user' and created_at >= $2 order by id asc limit 5000", [e.id, new Date(startMs)])).rows;
    const hits = new Map();
    for (const r of rows) {
      const ms = new Date(r.created_at).getTime(); const day = dayStr(ms, e.tz);
      if (hits.has(day)) continue;
      const lm = localMinutes(ms, e.tz); const w = windows.find((x) => lm >= x.start && lm < x.end);
      if (w) hits.set(day, { slot: w.key, at: new Date(ms).toISOString() });
    }
    const now = nowMs(); const today = dayStr(now, e.tz); const lm = localMinutes(now, e.tz);
    let lost = 0;
    for (let t = startMs + DAY_MS; dayStr(t, e.tz) < today && t < now; t += DAY_MS) if (!hits.has(dayStr(t, e.tz))) lost += 1;
    const hit = hits.get(today);
    const status = hit ? 'hit' : windows.some((w) => lm < w.end) ? 'pending' : 'lost';
    return { windows, today: { status, slot: hit ? hit.slot : null, at: hit ? hit.at : null, next: hit ? null : (windows.find((w) => lm < w.end) || null) }, lost_days: Math.min(lost, sub.days), hit_days: hits.size };
  }
  // next reminder: the soonest "start minus 10 min" among the periods
  const nextReminder = (after, tz, windows) => windows.map((w) => nextDue(after, tz, (w.start - REMIND_BEFORE_MIN + 1440) % 1440)).sort((a, b) => a - b)[0] || null;

  // Creates "lesson time" notifications for every due schedule. Safe to call often and from several instances.
  async function tick() {
    await expirePending();
    const due = (await q("select id, user_id, tz, sched_minutes, sched_slots, next_due_at from ai_enrollments where sched_minutes is not null and next_due_at is not null and next_due_at <= now() limit 200")).rows;
    for (const e of due) {
      const sub = await activeSub(e.id, new Date());
      const windows = slotWindows(e);
      const upcoming = windows.length ? nextReminder(nowMs(), e.tz, windows) : nextDue(nowMs(), e.tz, e.sched_minutes);
      const claimed = await q('update ai_enrollments set next_due_at = $3 where id = $1 and next_due_at = $2', [e.id, e.next_due_at, upcoming]);
      if (!claimed.rowCount) continue;
      if (!sub) continue;
      // once the learner has had today's lesson in one period, the reminders of the other periods are cancelled
      if (windows.length) { const a = await attendanceOf(e, sub); if (a && a.today.status === 'hit') continue; }
      await q("insert into ai_notifications (user_id, enrollment_id, kind, due_at) values ($1,$2,'lesson_time',$3) on conflict do nothing", [e.user_id, e.id, e.next_due_at]);
    }
    return due.length;
  }

  // ---------------------------------------------------------------- Public catalog
  app.get(`${P}/catalog`, ah(async (_req, res) => {
    const st = await loadSettings();
    let images = {};
    try { for (const row of (await q('select domain_key, extract(epoch from updated_at)::bigint as v from academy_images')).rows) images[row.domain_key] = Number(row.v); } catch { images = {}; }
    res.json({
      domains: DOMAINS.map((d) => ({ domain: d, courses: COURSES.filter((c) => c.domain === d).map((c) => pub(c, false, st)) })),
      images,
      plans: planList(st), costs: COST, pass_percent: PASS_PERCENT, ai_ready: !!(claude && claude.configured),
    });
  }));

  app.get(`${P}/courses/:id`, ah(async (req, res) => {
    const c = COURSE_BY_ID[req.params.id];
    if (!c) throw new HttpError(404, 'not_found');
    const st = await loadSettings();
    res.json({ course: pub(c, true, st), plans: planList(st) });
  }));

  const validTz = (tz) => { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return typeof tz === 'string' && tz.length <= 64; } catch { return false; } };
  const subView = (sub, used) => (sub ? { id: sub.id, plan_id: sub.plan_id, days: sub.days, daily_cap: sub.daily_cap, starts_at: sub.starts_at, ends_at: sub.ends_at, used_today: used } : null);

  // ---------------------------------------------------------------- My academy
  app.get(`${P}/me`, requireAuth, ah(async (req, res) => {
    await expirePending(req.user.id); await retryIncidents(req.user);
    const r = await q(
      `select e.id, e.course_id, e.lang, e.last_unit, e.created_at, e.tz, e.sched_minutes, e.sched_slots,
         (select count(*) from ai_unit_progress p where p.enrollment_id = e.id and p.status = 'mastered')::int as mastered
       from ai_enrollments e where e.user_id = $1 order by e.created_at desc`, [req.user.id]);
    const enrollments = [];
    for (const e of r.rows.filter((x) => COURSE_BY_ID[x.course_id])) {
      const c = COURSE_BY_ID[e.course_id];
      const sub = await activeSub(e.id);
      enrollments.push({ ...e, title: c.title, domain: c.domain, unit_count: c.units.length, percent: Math.round((e.mastered / c.units.length) * 100), subscription: subView(sub, sub ? await usedToday(e) : 0), attendance: sub ? await attendanceOf(e, sub) : null });
    }
    const unread = (await q('select count(*)::int as n from ai_notifications where user_id = $1 and read_at is null', [req.user.id])).rows[0].n;
    res.json({ enrollments, unread });
  }));

  app.post(`${P}/enroll`, requireAuth, writeLimiter, ah(async (req, res) => {
    const b = req.body || {};
    if (typeof b.courseId !== 'string' || !COURSE_BY_ID[b.courseId]) throw bad('course_invalid');
    const lang = b.lang === 'fr' ? 'fr' : 'en';
    const level = LEVELS.includes(b.level) ? b.level : 'beginner';
    let age = null;
    if (b.age != null && b.age !== '') { age = num(b.age, { min: 4, max: 100, field: 'age', integer: true }); }
    const goal = typeof b.goal === 'string' ? b.goal.trim().slice(0, 200) : '';
    const tz = validTz(b.tz) ? b.tz : 'UTC';
    const r = await q(
      `insert into ai_enrollments (user_id, course_id, lang, level, age, goal, tz) values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (user_id, course_id) do update set lang = excluded.lang, level = excluded.level, age = excluded.age, goal = excluded.goal, tz = excluded.tz returning id`,
      [req.user.id, b.courseId, lang, level, age, goal, tz]);
    res.status(201).json({ id: r.rows[0].id });
  }));

  async function loadEnrollment(req) {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q('select * from ai_enrollments where id = $1 and user_id = $2', [req.params.id, req.user.id]);
    const e = r.rows[0];
    if (!e || !COURSE_BY_ID[e.course_id]) throw new HttpError(404, 'not_found');
    return { e, course: COURSE_BY_ID[e.course_id] };
  }
  const readUnit = (course, v) => {
    const i = typeof v === 'string' ? Number(v) : v;
    if (!Number.isInteger(i) || i < 0 || i >= course.units.length) throw bad('unit_invalid');
    return course.units[i];
  };
  const masteredCount = async (id) => (await q("select count(*)::int as n from ai_unit_progress where enrollment_id = $1 and status = 'mastered'", [id])).rows[0].n;

  app.get(`${P}/enrollments/:id`, requireAuth, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const sub = await activeSub(e.id);
    const prog = (await q('select unit_index, status, best_score from ai_unit_progress where enrollment_id = $1', [e.id])).rows;
    const done = prog.filter((p) => p.status === 'mastered');
    const recommended = course.units.findIndex((u) => !done.some((p) => p.unit_index === u.index));
    const unit = readUnit(course, req.query.unit != null ? req.query.unit : (recommended >= 0 ? recommended : e.last_unit));
    const msgs = await q(
      `select id, role, content, created_at from ai_messages where enrollment_id = $1 and unit_index = $2
       order by id desc limit 60`, [e.id, unit.index]);
    const st0 = await loadSettings();
    res.json({
      enrollment: { id: e.id, lang: e.lang, level: e.level, age: e.age, goal: e.goal, tz: e.tz, sched_minutes: e.sched_minutes, sched_slots: e.sched_slots || null, next_due_at: e.next_due_at },
      attendance: sub ? await attendanceOf(e, sub) : null,
      ai_ready: !!(claude && claude.configured), course: pub(course, true, st0), unit: unit.index, recommended_unit: recommended,
      progress: prog, messages: msgs.rows.reverse(), costs: COST, pass_percent: PASS_PERCENT, plans: planList(st0),
      subscription: subView(sub, sub ? await usedToday(e) : 0),
      pace: sub ? paceOf(e, sub, course, done.length) : null,
    });
  }));

  // The lesson language follows the language the learner currently uses in the app (it was frozen at enrolment before).
  app.post(`${P}/enrollments/:id/lang`, requireAuth, writeLimiter, ah(async (req, res) => {
    const { e } = await loadEnrollment(req);
    const lang = (req.body || {}).lang;
    if (lang !== 'fr' && lang !== 'en') throw bad('lang_invalid');
    if (e.lang !== lang) await q('update ai_enrollments set lang = $2 where id = $1', [e.id, lang]);
    res.json({ ok: true, lang });
  }));

  // Daily lesson time: the learner picks the hour; the app reminds them every day while subscribed.
  app.post(`${P}/enrollments/:id/schedule`, requireAuth, writeLimiter, ah(async (req, res) => {
    const { e } = await loadEnrollment(req);
    await requireAccess(e);
    const b = req.body || {};
    const tz = validTz(b.tz) ? b.tz : e.tz;
    if (b.minutes === null || b.slots === null) {
      await q('update ai_enrollments set sched_minutes = null, sched_slots = null, next_due_at = null, tz = $2 where id = $1', [e.id, tz]);
      return res.json({ ok: true, next_due_at: null });
    }
    if (b.slots && typeof b.slots === 'object') {
      const slots = {};
      for (const k of Object.keys(PERIODS)) {
        if (b.slots[k] == null) continue;
        const v = num(b.slots[k], { min: PERIODS[k][0], max: PERIODS[k][1], field: `slots.${k}`, integer: true });
        slots[k] = v;
      }
      if (!Object.keys(slots).length) throw new HttpError(400, 'invalid_input');
      const windows = slotWindows({ sched_slots: slots });
      const due = nextReminder(nowMs(), tz, windows);
      const first = Math.min(...windows.map((w) => w.start));
      await q('update ai_enrollments set sched_slots = $2, sched_minutes = $3, tz = $4, next_due_at = $5 where id = $1', [e.id, JSON.stringify(slots), first, tz, due]);
      return res.json({ ok: true, next_due_at: due.toISOString(), slots });
    }
    const minutes = num(b.minutes, { min: 0, max: 1439, field: 'minutes', integer: true });
    const due = nextDue(nowMs(), tz, minutes);
    await q('update ai_enrollments set sched_minutes = $2, sched_slots = null, tz = $3, next_due_at = $4 where id = $1', [e.id, minutes, tz, due]);
    res.json({ ok: true, next_due_at: due.toISOString() });
  }));

  // ---------------------------------------------------------------- Notifications
  app.get(`${P}/notifications`, requireAuth, ah(async (req, res) => {
    await tick().catch((err) => console.error('academy tick failed', err.message));
    const r = await q(
      `select n.id, n.enrollment_id, n.kind, n.due_at, n.created_at, e.course_id from ai_notifications n
       join ai_enrollments e on e.id = n.enrollment_id where n.user_id = $1 and n.read_at is null order by n.id desc limit 20`, [req.user.id]);
    res.json({ notifications: r.rows.filter((n) => COURSE_BY_ID[n.course_id]).map((n) => ({ ...n, title: COURSE_BY_ID[n.course_id].title })) });
  }));
  app.post(`${P}/notifications/read`, requireAuth, writeLimiter, ah(async (req, res) => {
    const id = req.body && req.body.enrollmentId;
    if (id && !UUID_RE.test(id)) throw bad('enrollment_invalid');
    await q('update ai_notifications set read_at = now() where user_id = $1 and read_at is null and ($2::uuid is null or enrollment_id = $2::uuid)', [req.user.id, id || null]);
    res.json({ ok: true });
  }));

  // ---------------------------------------------------------------- Dense unit material (written once, reused)
  const levelBucket = (l) => (LEVELS.includes(l) ? l : 'beginner');
  async function getMaterial(course, unit, lang, level) {
    const lv = levelBucket(level);
    const found = await q('select content from ai_unit_material where course_id = $1 and unit_index = $2 and level = $3 and lang = $4', [course.id, unit.index, lv, lang]);
    if (found.rows[0]) return found.rows[0].content;
    const key = `${course.id}|${unit.index}|${lv}|${lang}`;
    if (!matJobs.has(key)) {
      const job = tutor.generateMaterial(claude, { course, unit, lang, level: lv })
        .then(async (content) => { await q('insert into ai_unit_material (course_id, unit_index, level, lang, content) values ($1,$2,$3,$4,$5) on conflict do nothing', [course.id, unit.index, lv, lang, content]); return content; })
        .finally(() => matJobs.delete(key));
      matJobs.set(key, job);
    }
    return matJobs.get(key);
  }

  // Everything the teacher said in one unit, in order (what the Lesson tab shows and what the PDF contains).
  const lessonItems = async (e, unit) => (await q("select id, content, created_at from ai_messages where enrollment_id = $1 and unit_index = $2 and role = 'assistant' order by id asc limit 200", [e.id, unit.index])).rows;
  app.get(`${P}/enrollments/:id/lesson`, requireAuth, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const unit = readUnit(course, req.query.unit);
    await requireAccess(e);
    res.json({ unit: unit.index, items: await lessonItems(e, unit) });
  }));
  app.get(`${P}/enrollments/:id/lesson.pdf`, requireAuth, writeLimiter, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const unit = readUnit(course, req.query.unit);
    await requireAccess(e);
    const items = await lessonItems(e, unit);
    if (!items.length) throw new HttpError(404, 'not_found');
    const st = await loadSettings(); const L = e.lang === 'fr' ? 'fr' : 'en';
    const buf = await require('./pdf').buildLessonPdf({
      title: `${L === 'fr' ? 'Unité' : 'Unit'} ${unit.index + 1} : ${unit.title[L] || unit.title.en}`, courseTitle: course.title[L] || course.title.en,
      teacher: teacherOf(course, st), lang: L, items: items.map((x) => x.content), generatedOn: new Date().toISOString().slice(0, 10),
    });
    const fname = `learning-local-${course.id}-unit-${unit.index + 1}.pdf`.replace(/[^a-z0-9._-]/gi, '-');
    res.set('content-type', 'application/pdf').set('content-disposition', `attachment; filename="${fname}"`).set('cache-control', 'private, no-store').send(buf);
  }));

  // Read-only: the lesson notes already written for this unit (never generated here, never counted against the daily cap).
  app.get(`${P}/enrollments/:id/material`, requireAuth, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const unit = readUnit(course, req.query.unit);
    await requireAccess(e);
    const f = await q('select content from ai_unit_material where course_id = $1 and unit_index = $2 and level = $3 and lang = $4', [course.id, unit.index, levelBucket(e.level), e.lang]);
    res.json({ unit: unit.index, material: f.rows[0] ? f.rows[0].content : null });
  }));

  // Spoken version of tutor text, for phones whose browser has no voice. Only text that is really in one of the learner's
  // own tutor messages can be spoken, there is an active subscription, and a daily limit protects the free AI quota.
  const ttsDaily = new Map(); const TTS_DAILY_MAX = 150;
  const normText = (s) => String(s).replace(/[*_`#>]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  app.post(`${P}/enrollments/:id/tts`, requireAuth, writeLimiter, ah(async (req, res) => {
    if (!claude || typeof claude.speak !== 'function' || !claude.configured) throw new HttpError(501, 'tts_unavailable');
    const { e, course } = await loadEnrollment(req);
    await requireAccess(e);
    const st = await loadSettings();
    const b = req.body || {};
    if (!/^\d{1,15}$/.test(String(b.messageId || ''))) throw bad('message_invalid');
    const msg = (await q("select content from ai_messages where id = $1 and enrollment_id = $2 and role = 'assistant'", [b.messageId, e.id])).rows[0];
    if (!msg) throw new HttpError(404, 'not_found');
    const parts = Array.isArray(b.parts) ? b.parts.slice(0, 8).map((x) => String(x).trim()).filter(Boolean) : [];
    const whole = normText(msg.content);
    if (!parts.length || parts.some((x) => x.length > 400 || !whole.includes(normText(x)))) throw bad('text_invalid');
    const key = `${req.user.id}|${new Date().toISOString().slice(0, 10)}`;
    const used = ttsDaily.get(key) || 0;
    if (used >= TTS_DAILY_MAX) throw new HttpError(429, 'daily_limit');
    ttsDaily.set(key, used + 1);
    if (ttsDaily.size > 5000) ttsDaily.clear();
    try {
      const audio = await claude.speak(parts.join('\n'), { voice: voiceFor(teacherOf(course, st)) });
      res.set('content-type', 'audio/wav').set('cache-control', 'private, no-store').send(audio);
    } catch (err) { metrics.noteAiError(err); console.error('academy tts failed', err && err.status, err && err.name, err && err.message ? String(err.message).slice(0, 120) : ''); ttsDaily.set(key, used); throw new HttpError(503, 'tts_unavailable'); }
  }));

  // The learner speaks: the recording is turned into text, then sent to the teacher like a typed message (which is what counts
  // against the daily cap). Needs an active subscription, a small recording and a daily limit.
  const sttDaily = new Map(); const STT_DAILY_MAX = 60;
  const AUDIO_MIMES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/aac', 'audio/x-m4a'];
  const audioParser = require('express').json({ limit: '3mb' });
  app.post(`${P}/enrollments/:id/stt`, requireAuth, writeLimiter, audioParser, ah(async (req, res) => {
    if (!claude || typeof claude.transcribe !== 'function' || !claude.configured) throw new HttpError(501, 'stt_unavailable');
    const { e } = await loadEnrollment(req);
    await requireAccess(e);
    const b = req.body || {};
    const mime = String(b.mime || '').split(';')[0].trim().toLowerCase();
    if (!AUDIO_MIMES.includes(mime)) throw bad('audio_invalid');
    const audio = Buffer.from(String(b.data || '').replace(/^data:[^,]*,/, ''), 'base64');
    if (audio.length < 200 || audio.length > 2_000_000) throw bad('audio_invalid');
    const key = `${req.user.id}|${new Date().toISOString().slice(0, 10)}`;
    const used = sttDaily.get(key) || 0;
    if (used >= STT_DAILY_MAX) throw new HttpError(429, 'daily_limit');
    sttDaily.set(key, used + 1);
    if (sttDaily.size > 5000) sttDaily.clear();
    try {
      const text = (await claude.transcribe({ audio, mime })).slice(0, 1500);
      res.json({ text });
    } catch (err) { metrics.noteAiError(err); console.error('academy stt failed', err && err.status, err && err.name, err && err.message ? String(err.message).slice(0, 120) : ''); sttDaily.set(key, used); throw new HttpError(503, 'stt_unavailable'); }
  }));

  // ---------------------------------------------------------------- Tutor chat
  app.post(`${P}/enrollments/:id/chat`, requireAuth, needAi, writeLimiter, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const unit = readUnit(course, req.body && req.body.unitIndex);
    const message = str(req.body && req.body.message, { min: 1, max: 1500, field: 'message' });
    const sub = await requireAccess(e);
    burst(req.user.id, 'chat', parseInt(process.env.AI_BURST_PER_MIN, 10) || 8);
    await spend(e, sub, COST.chat);
    let userMsgId;
    try {
      userMsgId = (await q('insert into ai_messages (enrollment_id, unit_index, role, content) values ($1,$2,$3,$4) returning id', [e.id, unit.index, 'user', message])).rows[0].id;
      const hist = (await q('select role, content from ai_messages where enrollment_id = $1 and unit_index = $2 order by id desc limit 16', [e.id, unit.index])).rows.reverse();
      while (hist.length && hist[0].role !== 'user') hist.shift();
      const mem = (await q('select summary from ai_memory where enrollment_id = $1', [e.id])).rows[0];
      const mastered = await masteredCount(e.id);
      const material = await getMaterial(course, unit, e.lang, e.level).catch(() => null); // lessons still work without it
      const st1 = await loadSettings();
      const system = tutor.buildSystemPrompt({
        course, unit, lang: e.lang, memory: mem && mem.summary, material,
        profile: { level: e.level, age: e.age, goal: e.goal },
        plan: { style: (DEFAULT_PLANS.find((p) => p.id === sub.plan_id) || {}).style || '', daily_cap: sub.daily_cap },
        owner: ownerExtra(course, st1), teacher: teacherOf(course, st1),
        pace: paceOf(e, sub, course, mastered),
        attendance: await attendanceOf(e, sub),
      });
      // The course language decides the reply language, whatever language the previous turns or the button label used.
      const langNote = e.lang === 'fr' ? '\n\n[Réponds en français.]' : '\n\n[Answer in English.]';
      const msgs = hist.map((m, i) => (i === hist.length - 1 && m.role === 'user' ? { ...m, content: m.content + langNote } : m));
      const reply = await claude.complete({ system, messages: msgs, maxTokens: 1600 });
      const saved = (await q('insert into ai_messages (enrollment_id, unit_index, role, content) values ($1,$2,$3,$4) returning id, created_at', [e.id, unit.index, 'assistant', reply])).rows[0];
      await q('update ai_enrollments set last_unit = $2 where id = $1', [e.id, unit.index]);
      await q("insert into ai_unit_progress (enrollment_id, unit_index) values ($1,$2) on conflict do nothing", [e.id, unit.index]);
      const turns = (await q(
        `insert into ai_memory (enrollment_id, turns_since) values ($1, 1)
         on conflict (enrollment_id) do update set turns_since = ai_memory.turns_since + 1 returning turns_since, summary`, [e.id])).rows[0];
      if (turns.turns_since >= tutor.MEMORY_EVERY) {
        const job = (async () => {
          const recent = (await q('select role, content from ai_messages where enrollment_id = $1 order by id desc limit 14', [e.id])).rows.reverse();
          const summary = await tutor.refreshMemory(claude, { previous: turns.summary, recent, course, unit, lang: e.lang });
          await q('update ai_memory set summary = $2, turns_since = 0, updated_at = now() where enrollment_id = $1', [e.id, summary]);
        })().catch((err) => console.error('academy memory refresh failed', err && err.status)).finally(() => pending.delete(job));
        pending.add(job);
      }
      res.json({ message: { id: saved.id, role: 'assistant', content: reply, created_at: saved.created_at }, user_message_id: userMsgId, used_today: await usedToday(e), daily_cap: sub.daily_cap });
    } catch (err) {
      // A failed answer never counts against the daily limit.
      if (userMsgId) await q('delete from ai_messages where id = $1', [userMsgId]).catch(() => {});
      await refund(e, COST.chat);
      if (err instanceof HttpError) throw err;
      if (err && err.busy) throw new HttpError(429, 'ai_busy');
      metrics.noteAiError(err); console.error('academy chat failed', err && err.status, err && err.name, err && err.message ? String(err.message).slice(0, 120) : '');
      throw new HttpError(502, 'ai_unavailable');
    }
  }));

  app.post(`${P}/messages/:id/report`, requireAuth, writeLimiter, ah(async (req, res) => {
    if (!/^\d{1,18}$/.test(req.params.id)) throw new HttpError(404, 'not_found');
    const note = str(req.body && req.body.note, { max: 500, field: 'note' });
    const m = await q(
      `select m.id from ai_messages m join ai_enrollments e on e.id = m.enrollment_id
       where m.id = $1 and e.user_id = $2 and m.role = 'assistant'`, [req.params.id, req.user.id]);
    if (!m.rows[0]) throw new HttpError(404, 'not_found');
    await q('insert into ai_reports (user_id, message_id, note) values ($1,$2,$3)', [req.user.id, m.rows[0].id, note]);
    res.status(201).json({ ok: true });
  }));

  // ---------------------------------------------------------------- Quizzes
  const stripAnswers = (qs) => qs.map((x) => ({ q: x.q, options: x.options }));

  app.post(`${P}/enrollments/:id/quiz`, requireAuth, needAi, writeLimiter, ah(async (req, res) => {
    const { e, course } = await loadEnrollment(req);
    const unit = readUnit(course, req.body && req.body.unitIndex);
    const sub = await requireAccess(e);
    // Reuse a recent unfinished quiz instead of counting twice.
    const open = await q(
      `select id, questions from ai_quizzes where enrollment_id = $1 and unit_index = $2 and submitted_at is null
       and created_at > now() - interval '30 minutes' order by created_at desc limit 1`, [e.id, unit.index]);
    if (open.rows[0]) return res.json({ quiz: { id: open.rows[0].id, questions: stripAnswers(open.rows[0].questions) }, used_today: await usedToday(e) });
    await spend(e, sub, COST.quiz);
    try {
      const mem = (await q('select summary from ai_memory where enrollment_id = $1', [e.id])).rows[0];
      const recent = (await q("select content from ai_messages where enrollment_id = $1 and unit_index = $2 and role = 'assistant' order by id desc limit 4", [e.id, unit.index])).rows.reverse().map((m) => m.content).join('\n---\n');
      const questions = await tutor.generateQuiz(claude, { course, unit, lang: e.lang, memory: mem && mem.summary, recent });
      const ins = await q('insert into ai_quizzes (enrollment_id, unit_index, questions) values ($1,$2,$3::jsonb) returning id', [e.id, unit.index, JSON.stringify(questions)]);
      res.json({ quiz: { id: ins.rows[0].id, questions: stripAnswers(questions) }, used_today: await usedToday(e) });
    } catch (err) {
      await refund(e, COST.quiz);
      if (err instanceof HttpError) throw err;
      console.error('academy quiz failed', err && err.status);
      throw new HttpError(502, 'ai_unavailable');
    }
  }));

  app.post(`${P}/quizzes/:id/submit`, requireAuth, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const r = await q(
      `select z.*, e.course_id from ai_quizzes z join ai_enrollments e on e.id = z.enrollment_id
       where z.id = $1 and e.user_id = $2`, [req.params.id, req.user.id]);
    const z = r.rows[0];
    if (!z) throw new HttpError(404, 'not_found');
    const questions = z.questions;
    const results = (answers) => questions.map((x, i) => ({ correct: answers[i] === x.answer, answer: x.answer, picked: answers[i], explanation: x.explanation }));
    if (z.submitted_at) return res.json({ score: z.score, passed: z.score >= PASS_PERCENT, results: results(z.answers || []), already: true });
    const answers = req.body && req.body.answers;
    if (!Array.isArray(answers) || answers.length !== questions.length || !answers.every((a) => Number.isInteger(a) && a >= 0 && a <= 3)) throw bad('answers_invalid');
    const res2 = results(answers);
    const score = Math.round((res2.filter((x) => x.correct).length / questions.length) * 100);
    const u = await q('update ai_quizzes set answers = $2::jsonb, score = $3, submitted_at = now() where id = $1 and submitted_at is null', [z.id, JSON.stringify(answers), score]);
    if (!u.rowCount) throw new HttpError(409, 'already_submitted');
    const passed = score >= PASS_PERCENT;
    await q(
      `insert into ai_unit_progress (enrollment_id, unit_index, status, best_score) values ($1,$2,$3,$4)
       on conflict (enrollment_id, unit_index) do update set best_score = greatest(ai_unit_progress.best_score, $4),
         status = case when ai_unit_progress.status = 'mastered' or $3 = 'mastered' then 'mastered' else 'learning' end, updated_at = now()`,
      [z.enrollment_id, z.unit_index, passed ? 'mastered' : 'learning', score]);
    const course = COURSE_BY_ID[z.course_id];
    const mastered = await masteredCount(z.enrollment_id);
    res.json({ score, passed, results: res2, course_done: mastered >= course.units.length, next_unit: passed && z.unit_index + 1 < course.units.length ? z.unit_index + 1 : null });
  }));

  // ---------------------------------------------------------------- Subscribing with Pi (one payment for the whole period)
  app.post(`${P}/enrollments/:id/subscribe`, requireAuth, writeLimiter, ah(async (req, res) => {
    if (!claude || !claude.configured) throw new HttpError(503, 'ai_not_configured'); // never take a payment for a teacher that cannot answer
    const { e } = await loadEnrollment(req);
    const plan = (await getPlans()).find((p) => p.id === (req.body && req.body.planId));
    if (!plan) throw bad('plan_invalid');
    const r = await q('insert into ai_subscriptions (enrollment_id, user_id, plan_id, price_pi, days, daily_cap) values ($1,$2,$3,$4,$5,$6) returning id',
      [e.id, req.user.id, plan.id, plan.price_pi, plan.days, plan.daily_cap]);
    res.status(201).json({ subscription: { id: r.rows[0].id, plan_id: plan.id, price_pi: plan.price_pi, days: plan.days } });
  }));

  function checkSubPayment(p, sub, user) {
    if (!p || p.user_uid !== user.pi_uid) throw new HttpError(403, 'payment_user_mismatch');
    if (!p.metadata || p.metadata.subscriptionId !== sub.id) throw new HttpError(409, 'payment_booking_mismatch');
    if (!sameAmount(p.amount, sub.price_pi)) throw new HttpError(409, 'payment_amount_mismatch');
    if (p.status && (p.status.cancelled || p.status.user_cancelled)) throw new HttpError(409, 'payment_cancelled');
  }

  app.post(`${P}/payments/approve`, requireAuth, writeLimiter, ah(async (req, res) => {
    const { paymentId, subscriptionId } = req.body || {};
    if (typeof paymentId !== 'string' || !PAYMENT_ID_RE.test(paymentId)) throw bad('payment_invalid');
    if (typeof subscriptionId !== 'string' || !UUID_RE.test(subscriptionId)) throw bad('subscription_invalid');
    const sub = (await q('select * from ai_subscriptions where id = $1 and user_id = $2', [subscriptionId, req.user.id])).rows[0];
    if (!sub) throw new HttpError(404, 'not_found');
    if (sub.status !== 'pending') throw new HttpError(409, 'subscription_not_pending');
    const p = await pi.getPayment(paymentId);
    checkSubPayment(p, sub, req.user);
    const bind = await q("update ai_subscriptions set pi_payment_id = $1 where id = $2 and status = 'pending' and (pi_payment_id is null or pi_payment_id = $1)", [paymentId, sub.id]);
    if (!bind.rowCount) throw new HttpError(409, 'booking_already_has_payment');
    if (!(p.status && p.status.developer_approved)) await piStep('approve', () => pi.approve(paymentId));
    res.json({ ok: true });
  }));

  // ---- payment incident queue: money may have moved but the subscription was not activated
  async function openIncident(userId, subscriptionId, paymentId, txid, kind, note) {
    payLog('incident', kind, '-'); console.error(`academy-pay incident ${kind}`);
    await q("insert into ai_payment_incidents (user_id, subscription_id, pi_payment_id, txid, kind, note) select $1,$2,$3,$4,$5,$6 where not exists (select 1 from ai_payment_incidents where subscription_id = $2 and kind = $5 and status = 'open')",
      [userId, subscriptionId, paymentId, txid, kind, note]).catch(() => {});
  }
  // retried every time the learner comes back (GET /me)
  async function retryIncidents(user) {
    let open = [];
    try { open = (await q("select id, subscription_id, pi_payment_id, txid from ai_payment_incidents where user_id = $1 and status = 'open' and kind = 'activation_failed' and pi_payment_id is not null limit 5", [user.id])).rows; } catch { return; } // table missing: nothing to retry
    for (const inc of open) {
      try { await finishSubscription(inc.pi_payment_id, user, inc.txid); await q("update ai_payment_incidents set status = 'resolved', note = 'activated on sign-in' where id = $1", [inc.id]); } catch { /* stays open for the owner */ }
    }
  }
  // a pending subscription that never reached Pi (no payment id) is dropped after 30 minutes
  const expirePending = (userId) => q("update ai_subscriptions set status = 'cancelled' where status = 'pending' and pi_payment_id is null and created_at < now() - interval '30 minutes'" + (userId ? ' and user_id = $1' : ''), userId ? [userId] : []).catch(() => {});

  async function finishSubscription(paymentId, user, clientTxid) {
    const sub = (await q('select * from ai_subscriptions where pi_payment_id = $1 and user_id = $2', [paymentId, user.id])).rows[0];
    if (!sub) throw new HttpError(404, 'not_found');
    if (sub.status === 'paid') return { already: true };
    const p = await pi.getPayment(paymentId);
    checkSubPayment(p, sub, user);
    if (!(p.status && p.status.developer_approved)) throw new HttpError(409, 'payment_not_approved');
    const txid = (p.transaction && p.transaction.txid) || clientTxid;
    if (typeof txid !== 'string' || !TXID_RE.test(txid)) throw bad('txid_invalid');
    if (!(p.status && p.status.developer_completed)) await piStep('complete', () => pi.complete(paymentId, txid));
    // Renewal while still subscribed continues right after the current period.
    const cur = await q("select max(ends_at) as e from ai_subscriptions where enrollment_id = $1 and status = 'paid'", [sub.enrollment_id]);
    const startMs = Math.max(nowMs(), cur.rows[0].e ? new Date(cur.rows[0].e).getTime() : 0);
    const starts = new Date(startMs); const ends = new Date(startMs + sub.days * DAY_MS);
    let u;
    try {
      u = await q("update ai_subscriptions set status = 'paid', txid = $2, paid_at = now(), starts_at = $3, ends_at = $4 where id = $1 and status in ('pending','cancelled') returning id", [sub.id, txid, starts, ends]);
    } catch (dbErr) { await openIncident(user.id, sub.id, paymentId, txid, 'activation_failed', 'database error after Pi complete'); throw dbErr; }
    if (!u.rowCount) {
      const again = await q('select status from ai_subscriptions where id = $1', [sub.id]);
      if (again.rows[0] && again.rows[0].status === 'paid') return { already: true };
      await openIncident(user.id, sub.id, paymentId, txid, 'activation_failed', 'subscription not updated after Pi complete');
      throw new HttpError(409, 'payment_booking_not_updated');
    }
    await q("update ai_payment_incidents set status = 'resolved', note = 'activated' where subscription_id = $1 and status = 'open'", [sub.id]).catch(() => {});
    return { already: false, enrollment_id: sub.enrollment_id, ends_at: ends.toISOString() };
  }

  app.post(`${P}/payments/complete`, requireAuth, writeLimiter, ah(async (req, res) => {
    const { paymentId, txid } = req.body || {};
    if (typeof paymentId !== 'string' || !PAYMENT_ID_RE.test(paymentId)) throw bad('payment_invalid');
    const r = await finishSubscription(paymentId, req.user, txid);
    res.json({ ok: true, ...r });
  }));

  app.post(`${P}/payments/abandon`, requireAuth, writeLimiter, ah(async (req, res) => {
    const id = req.body && req.body.subscriptionId;
    if (typeof id !== 'string' || !UUID_RE.test(id)) throw bad('subscription_invalid');
    await q("update ai_subscriptions set status = 'cancelled' where id = $1 and user_id = $2 and status = 'pending' and txid is null", [id, req.user.id]);
    res.json({ ok: true });
  }));

  // Called by the shared "incomplete payment" handler: returns null when the payment is not an Academy subscription.
  async function handleIncomplete(paymentId, user, p) {
    const r = await q('select id from ai_subscriptions where pi_payment_id = $1 and user_id = $2', [paymentId, user.id]);
    if (!r.rows[0]) return null;
    const approved = !!(p.status && p.status.developer_approved);
    const done = !!(p.status && p.status.developer_completed);
    const txid = p.transaction && p.transaction.txid;
    if (txid && (approved || done)) { await finishSubscription(paymentId, user, txid); return { ok: true, resolved: 'completed' }; }
    if (!(p.status && (p.status.cancelled || p.status.user_cancelled))) { try { await piStep('cancel', () => pi.cancel(paymentId)); } catch { /* retried at next sign-in */ } }
    await q("update ai_subscriptions set status = 'cancelled' where id = $1 and status = 'pending'", [r.rows[0].id]);
    return { ok: true, resolved: 'cancelled' };
  }

  // ---------------------------------------------------------------- Admin: payment incidents
  // Owner: state of the AI key pool (counters only, never the keys) and the AI use of the day.
  app.get(`${P}/admin/ai-health`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const h = claude && claude.health ? claude.health() : { keys: [] };
    const used = (await q("select count(*)::int as n from ai_messages where role = 'assistant' and created_at >= date_trunc('day', now())")).rows[0].n;
    res.json({ configured: !!(claude && claude.configured), model: claude && claude.model, ...h, answers_today: used, quota_429_last_hour: metrics.quota429LastHour() });
  }));

  app.get(`${P}/admin/incidents`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const r = await q(`select i.id, i.kind, i.status, i.note, i.created_at, i.pi_payment_id, i.txid, u.username, s.plan_id, s.price_pi
      from ai_payment_incidents i join users u on u.id = i.user_id left join ai_subscriptions s on s.id = i.subscription_id order by (i.status = 'open') desc, i.created_at desc limit 100`);
    res.json({ incidents: r.rows });
  }));
  app.post(`${P}/admin/incidents/:id/recheck`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!UUID_RE.test(req.params.id)) throw new HttpError(404, 'not_found');
    const inc = (await q('select * from ai_payment_incidents where id = $1', [req.params.id])).rows[0];
    if (!inc) throw new HttpError(404, 'not_found');
    if (inc.status !== 'open') return res.json({ ok: true, status: inc.status });
    if (!inc.pi_payment_id) throw bad('payment_invalid');
    const user = (await q('select id, pi_uid, username from users where id = $1', [inc.user_id])).rows[0];
    const p = await pi.getPayment(inc.pi_payment_id);
    const cancelled = !!(p.status && (p.status.cancelled || p.status.user_cancelled));
    const txid = (p.transaction && p.transaction.txid) || inc.txid;
    let status = 'open'; let note = 'payment still not final on Pi';
    if (cancelled) {
      await q("update ai_subscriptions set status = 'cancelled' where id = $1 and status = 'pending'", [inc.subscription_id]);
      status = 'cancelled'; note = 'payment cancelled on Pi';
    } else if (txid && p.status && (p.status.developer_approved || p.status.developer_completed)) {
      await finishSubscription(inc.pi_payment_id, user, txid); status = 'resolved'; note = 'activated by the owner';
    }
    await q('update ai_payment_incidents set status = $2, note = $3 where id = $1', [inc.id, status, note]);
    res.json({ ok: true, status });
  }));

  // ---------------------------------------------------------------- Admin: grant a subscription (testing, support)
  app.post(`${P}/admin/grant`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    const username = str(req.body && req.body.username, { min: 1, max: 60, field: 'username' });
    const plan = (await getPlans()).find((p) => p.id === (req.body && req.body.planId));
    if (!plan) throw bad('plan_invalid');
    if (!req.body || !COURSE_BY_ID[req.body.courseId]) throw bad('course_invalid');
    const u = await q('select id from users where lower(username) = lower($1) and pi_uid not like $2', [username.replace(/^@/, ''), 'deleted-%']);
    if (!u.rows[0]) throw new HttpError(404, 'not_found');
    const en = await q("insert into ai_enrollments (user_id, course_id) values ($1,$2) on conflict (user_id, course_id) do update set course_id = excluded.course_id returning id", [u.rows[0].id, req.body.courseId]);
    const now = new Date(); const ends = new Date(nowMs() + plan.days * DAY_MS);
    await q("insert into ai_subscriptions (enrollment_id, user_id, plan_id, price_pi, days, daily_cap, status, paid_at, starts_at, ends_at) values ($1,$2,$3,$4,$5,$6,'paid',now(),$7,$8)",
      [en.rows[0].id, u.rows[0].id, plan.id, plan.price_pi, plan.days, plan.daily_cap, now, ends]);
    res.json({ ok: true, enrollment_id: en.rows[0].id });
  }));


  // ---------------------------------------------------------------- Owner space: prices, instructions to the tutor, teacher names, module pictures
  const NAME_RE = /^[\p{L}][\p{L}' .-]{0,29}$/u;
  app.get(`${P}/admin/settings`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const st = await loadSettings();
    const imgs = {};
    try { for (const row of (await q('select domain_key from academy_images')).rows) imgs[row.domain_key] = true; } catch { /* none */ }
    res.json({
      plans: planList(st), defaults: DEFAULT_PLANS,
      ai: { global: (st.ai && st.ai.global) || '', domains: (st.ai && st.ai.domains) || {} },
      teachers: Object.fromEntries(DOMAINS.map((d) => [d, teacherOf({ domain: d, teacher: (COURSES.find((c) => c.domain === d) || {}).teacher }, st)])),
      domains: DOMAINS, image_keys: IMAGE_KEYS, custom_images: imgs,
    });
  }));

  const saveSetting = (key, value) => q('insert into academy_settings (key, value, updated_at) values ($1, $2::jsonb, now()) on conflict (key) do update set value = excluded.value, updated_at = now()', [key, JSON.stringify(value)]);

  app.put(`${P}/admin/settings`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    const b = req.body || {};
    if (b.plans) {
      const out = {};
      for (const d of DEFAULT_PLANS) {
        const p = b.plans[d.id]; if (!p) continue;
        const price = Number(p.price_pi); const days = Number(p.days); const cap = Number(p.daily_cap);
        if (!(price >= 0.1 && price <= 10000) || !Number.isInteger(days) || days < 1 || days > 365 || !Number.isInteger(cap) || cap < 5 || cap > 5000) throw bad('plan_invalid');
        out[d.id] = { price_pi: Math.round(price * 1e6) / 1e6, days, daily_cap: cap };
      }
      await saveSetting('plans', out);
    }
    if (b.ai) {
      const clean = (s) => String(s || '').replace(/\u0000/g, '').trim().slice(0, 1500);
      const domains = {};
      for (const d of DOMAINS) { const t = clean(b.ai.domains && b.ai.domains[d]); if (t) domains[d] = t; }
      await saveSetting('ai', { global: clean(b.ai.global), domains });
    }
    if (b.teachers) {
      const t = {};
      for (const d of DOMAINS) { const n = String((b.teachers && b.teachers[d]) || '').trim(); if (!n) continue; if (!NAME_RE.test(n)) throw bad('teacher_invalid'); t[d] = n; }
      await saveSetting('teachers', t);
    }
    dropSettingsCache();
    res.json({ ok: true });
  }));

  // Module pictures: the browser resizes to a small JPEG first; we check the real bytes and store them in the database.
  const imageParser = require('express').json({ limit: '2800kb' });
  app.put(`${P}/admin/images/:key`, requireAuth, requireAdmin, writeLimiter, imageParser, ah(async (req, res) => {
    const key = req.params.key; if (!IMAGE_KEYS.includes(key)) throw new HttpError(404, 'not_found');
    const b64 = String((req.body && req.body.data) || '').replace(/^data:[^,]*,/, '');
    const buf = Buffer.from(b64, 'base64');
    if (!buf.length || buf.length > IMAGE_MAX) throw bad('image_invalid');
    const jpeg = buf[0] === 0xff && buf[1] === 0xd8; const png = buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    const webp = buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP';
    if (!(jpeg || png || webp)) throw bad('image_invalid');
    await q("insert into academy_images (domain_key, mime, data, updated_at) values ($1,$2,$3,now()) on conflict (domain_key) do update set mime = excluded.mime, data = excluded.data, updated_at = now()", [key, jpeg ? 'image/jpeg' : png ? 'image/png' : 'image/webp', buf]);
    res.json({ ok: true });
  }));
  app.delete(`${P}/admin/images/:key`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!IMAGE_KEYS.includes(req.params.key)) throw new HttpError(404, 'not_found');
    await q('delete from academy_images where domain_key = $1', [req.params.key]);
    res.json({ ok: true });
  }));
  app.get(`${P}/domain-image/:key`, ah(async (req, res) => {
    const row = IMAGE_KEYS.includes(req.params.key) ? (await q('select mime, data from academy_images where domain_key = $1', [req.params.key])).rows[0] : null;
    if (!row) throw new HttpError(404, 'not_found');
    res.set('content-type', row.mime).set('cache-control', 'public, max-age=3600').set('x-content-type-options', 'nosniff').send(Buffer.from(row.data));
  }));

  app.get(`${P}/admin/subscriptions`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const r = await q(
      `select s.id, u.username, e.course_id, s.plan_id, s.price_pi, s.days, s.status, s.paid_at, s.ends_at
       from ai_subscriptions s join users u on u.id = s.user_id join ai_enrollments e on e.id = s.enrollment_id
       where s.status <> 'pending' order by s.id desc limit 100`);
    const t = await q("select count(*) filter (where status = 'paid') as paid, coalesce(sum(price_pi) filter (where status = 'paid'), 0) as total_pi from ai_subscriptions");
    res.json({ subscriptions: r.rows, paid: Number(t.rows[0].paid), total_pi: Number(t.rows[0].total_pi) });
  }));

  // Owner statistics / accounting for a period (read-only). ?from=YYYY-MM-DD&to=YYYY-MM-DD (default: last 30 days, max 366 days).
  const statsOf = async (req) => {
    const stats = require('./stats');
    const p = stats.parsePeriod(req.query.from, req.query.to);
    if (!p) throw new HttpError(400, 'period_invalid');
    return stats.collect(q, p);
  };
  app.get(`${P}/admin/stats`, requireAuth, requireAdmin, ah(async (req, res) => { res.json(await statsOf(req)); }));
  app.get(`${P}/admin/stats.pdf`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    const s = await statsOf(req);
    const buf = await require('./stats').buildStatsPdf(s);
    res.set('content-type', 'application/pdf').set('content-disposition', `attachment; filename="learning-local-stats-${s.period.from}_${s.period.to}.pdf"`).set('cache-control', 'private, no-store').send(buf);
  }));

  app.get(`${P}/admin/reports`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const r = await q(
      `select rp.id, rp.note, rp.created_at, m.content, e.course_id, m.unit_index
       from ai_reports rp join ai_messages m on m.id = rp.message_id join ai_enrollments e on e.id = m.enrollment_id
       order by rp.id desc limit 100`);
    res.json({ reports: r.rows });
  }));

  // Account deletion: remove all study data (messages, memory, quizzes, progress, reports, schedules, subscriptions).
  async function purgeUser(userId) {
    await q('delete from ai_reports where user_id = $1', [userId]);
    await q('delete from ai_notifications where user_id = $1', [userId]);
    await q('delete from test_feedback where user_id = $1', [userId]).catch(() => {}); // table may not exist (Mainnet)
    await q('delete from ai_payment_incidents where user_id = $1', [userId]).catch(() => {});
    await q('delete from ai_subscriptions where user_id = $1', [userId]);
    await q('delete from ai_enrollments where user_id = $1', [userId]);
  }

  return { handleIncomplete, purgeUser, tick, idle: () => Promise.allSettled([...pending]) };
}

module.exports = { mountAcademy, PLANS, COST };
