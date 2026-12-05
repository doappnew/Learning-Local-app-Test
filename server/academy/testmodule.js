'use strict';
// Testnet-only test module for a handful of Pioneers. Mounted ONLY when the network is "testnet" (see app.js).
// Only counters, statuses and the testers' own feedback text are stored or shown: never lesson conversations.
const STEPS = ['signin', 'enrolled', 'paid', 'tutor', 'quiz', 'periods', 'feedback'];
const CATS = ['login', 'payment', 'tutor', 'display', 'other'];
const MAX_TESTERS = 10;
const NEED = 5;

// One query: which of the 7 steps each user has really reached, from real server records.
const STEPS_SQL = `
  select u.id, u.username, u.created_at,
    exists (select 1 from ai_enrollments e where e.user_id = u.id) as enrolled,
    exists (select 1 from ai_subscriptions s where s.user_id = u.id and s.status = 'paid' and s.pi_payment_id is not null and s.txid is not null) as paid,
    exists (select 1 from ai_messages m join ai_enrollments e on e.id = m.enrollment_id where e.user_id = u.id and m.role = 'user') as tutor,
    exists (select 1 from ai_quizzes z join ai_enrollments e on e.id = z.enrollment_id where e.user_id = u.id and z.submitted_at is not null) as quiz,
    exists (select 1 from ai_enrollments e where e.user_id = u.id and e.sched_slots is not null and e.sched_slots::text not in ('null','[]','{}')) as periods,
    exists (select 1 from test_feedback f where f.user_id = u.id) as feedback
  from users u`;

const stepsOf = (r) => ({ signin: true, enrolled: !!r.enrolled, paid: !!r.paid, tutor: !!r.tutor, quiz: !!r.quiz, periods: !!r.periods, feedback: !!r.feedback });
const doneCount = (st) => STEPS.filter((k) => st[k]).length;
const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();
const csvCell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };

function mountTestModule({ app, q, requireAuth, writeLimiter, ah, HttpError, bad, isAdmin, metrics, version }) {
  const P = '/api/test';
  const requireAdmin = (req, _res, next) => (isAdmin(req.user) ? next() : next(new HttpError(403, 'forbidden')));

  app.get(`${P}/me`, requireAuth, ah(async (req, res) => {
    const r = (await q(STEPS_SQL + ' where u.id = $1', [req.user.id])).rows[0];
    const steps = stepsOf(r);
    res.json({ steps, done: doneCount(steps), total: STEPS.length });
  }));

  app.post(`${P}/feedback`, requireAuth, writeLimiter, ah(async (req, res) => {
    const category = String((req.body && req.body.category) || '');
    if (!CATS.includes(category)) throw bad('category_invalid');
    const text = clean(req.body && req.body.text);
    if (!text || text.length > 500) throw bad('text_invalid');
    const n = (await q("select count(*)::int as n from test_feedback where user_id = $1 and created_at > now() - interval '1 hour'", [req.user.id])).rows[0].n;
    if (n >= 10) throw new HttpError(429, 'too_many_feedback');
    await q('insert into test_feedback (user_id, category, text, app_version) values ($1,$2,$3,$4)', [req.user.id, category, text, String(version || '').slice(0, 40)]);
    res.json({ ok: true });
  }));

  // ---- owner: testers list
  app.get(`${P}/admin/testers`, requireAuth, requireAdmin, ah(async (_req, res) => {
    res.json({ testers: (await q('select id, pi_username, label, added_at from test_testers order by added_at')).rows, max: MAX_TESTERS });
  }));
  app.post(`${P}/admin/testers`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    const name = clean(req.body && req.body.pi_username).replace(/^@/, '').toLowerCase();
    if (!/^[a-z0-9_.-]{2,40}$/.test(name)) throw bad('username_invalid');
    const label = clean(req.body && req.body.label).slice(0, 60);
    const n = (await q('select count(*)::int as n from test_testers')).rows[0].n;
    if (n >= MAX_TESTERS) throw bad('too_many_testers');
    await q('insert into test_testers (pi_username, label) values ($1,$2) on conflict (pi_username) do update set label = excluded.label', [name, label]);
    res.json({ ok: true });
  }));
  app.delete(`${P}/admin/testers/:id`, requireAuth, requireAdmin, writeLimiter, ah(async (req, res) => {
    if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) throw new HttpError(404, 'not_found');
    await q('delete from test_testers where id = $1', [req.params.id]);
    res.json({ ok: true });
  }));

  // ---- owner: dashboard
  async function summary() {
    const testers = (await q('select pi_username, label from test_testers order by added_at')).rows;
    const rows = (await q(STEPS_SQL + ' order by u.created_at')).rows;
    const subs = (await q(`select distinct on (user_id) user_id, plan_id, status, paid_at from ai_subscriptions order by user_id, (status = 'paid') desc, created_at desc`)).rows;
    const subBy = Object.fromEntries(subs.map((s) => [s.user_id, s]));
    const used = (await q('select e.user_id, coalesce(sum(a.used),0)::int as used from ai_usage a join ai_enrollments e on e.id = a.enrollment_id where a.day = (now() at time zone \'utc\')::date group by e.user_id')).rows;
    const usedBy = Object.fromEntries(used.map((x) => [x.user_id, x.used]));
    const fb = (await q('select user_id, count(*)::int as n from test_feedback group by user_id')).rows;
    const fbBy = Object.fromEntries(fb.map((x) => [x.user_id, x.n]));
    const mk = (r, label) => {
      const steps = stepsOf(r); const s = subBy[r.id];
      return { username: r.username, label: label || '', first_login: r.created_at, steps, done: doneCount(steps), total: STEPS.length,
        plan: s ? s.plan_id : null, sub_status: s ? s.status : null, paid_at: s && s.status === 'paid' ? s.paid_at : null,
        messages_today: usedBy[r.id] || 0, feedback: fbBy[r.id] || 0 };
    };
    const byName = new Map(rows.map((r) => [String(r.username).toLowerCase(), r]));
    const listed = new Set(testers.map((t) => t.pi_username));
    const people = testers.map((t) => {
      const r = byName.get(t.pi_username);
      return r ? mk(r, t.label) : { username: t.pi_username, label: t.label || '', first_login: null, steps: null, done: 0, total: STEPS.length, plan: null, sub_status: null, paid_at: null, messages_today: 0, feedback: 0, not_yet: true };
    });
    const others = rows.filter((r) => !listed.has(String(r.username).toLowerCase())).map((r) => mk(r));
    const paidUsers = new Set([...people, ...others].filter((p) => p.steps && p.steps.paid && listed.has(String(p.username).toLowerCase())).map((p) => p.username));
    return { testers: people, others, paid_testers: paidUsers.size, needed: NEED, total_testers: testers.length };
  }
  app.get(`${P}/admin/summary`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const s = await summary();
    const fb = (await q(`select f.id, f.category, f.text, f.app_version, f.created_at, u.username from test_feedback f join users u on u.id = f.user_id order by f.created_at desc limit 200`)).rows;
    res.json({ ...s, feedback: fb, ai_quota_429_last_hour: metrics.quota429LastHour() });
  }));
  app.get(`${P}/admin/summary.csv`, requireAuth, requireAdmin, ah(async (_req, res) => {
    const s = await summary();
    const head = ['pi_username', 'label', 'listed', 'first_login', 'steps_done', 'steps_total', 'plan', 'subscription', 'paid_at', 'messages_today', 'feedback_count'];
    const line = (p, listed) => [p.username, p.label, listed ? 'yes' : 'no', p.first_login ? new Date(p.first_login).toISOString() : '', p.done, p.total, p.plan || '', p.sub_status || '', p.paid_at ? new Date(p.paid_at).toISOString() : '', p.messages_today, p.feedback].map(csvCell).join(',');
    const out = [head.join(','), ...s.testers.map((p) => line(p, true)), ...s.others.map((p) => line(p, false))].join('\n');
    res.type('text/csv').set('Content-Disposition', 'attachment; filename="testnet-testers.csv"').send(out);
  }));
}
module.exports = { mountTestModule, STEPS, CATS, MAX_TESTERS };
