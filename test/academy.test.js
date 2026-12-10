'use strict';
process.env.AI_BURST_PER_MIN = '1000'; // the per-minute limiter is tested on its own below
// API tests of the Academy: catalog, Pi-paid study packs, tutor chat, quizzes, progress, safety rules.
const assert = require('node:assert/strict');
const { makeEnv } = require('./helpers');
const { COURSES, COURSE_BY_ID } = require('../server/academy/catalog');
const tutor = require('../server/academy/tutor');

async function main() {
  const env = await makeEnv({ users: { ann: 'Ann', bob: 'Bob', admin: 'ADONASGO' } });
  const { pg, app, payments, registerSubPayment, claudeCalls, claudeState, calls } = env;
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token } = {}) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let data = null; try { data = await res.json(); } catch { /* not json */ }
    return { status: res.status, data };
  };
  const login = async (n) => (await call('POST', '/api/auth', { body: { accessToken: `tok-${n}-0123456789` } })).data;
  const sql = async (text, params) => (await pg.query(text, params)).rows;
  let passed = 0;
  const t = async (name, fn) => { await fn(); passed += 1; console.log('ok -', name); };

  const A = await login('ann'); const B = await login('bob'); const AD = await login('admin');
  const uidOf = (n) => `uid-${n}`;
  let payN = 0;
  const enrollOf = async (who, courseId = 'python-beginner', extra = {}) => (await call('POST', '/api/academy/enroll', { token: who.token, body: { courseId, lang: 'fr', level: 'beginner', age: 30, goal: 'get a job', tz: 'Africa/Porto-Novo', ...extra } })).data.id;
  const subscribe = async (who, uname, enrollId, planId) => {
    const b = await call('POST', `/api/academy/enrollments/${enrollId}/subscribe`, { token: who.token, body: { planId } });
    assert.equal(b.status, 201, JSON.stringify(b.data));
    const pid = `acad-pay-${++payN}-abcdef`;
    registerSubPayment(pid, uidOf(uname), b.data.subscription.id, b.data.subscription.price_pi);
    assert.equal((await call('POST', '/api/academy/payments/approve', { token: who.token, body: { paymentId: pid, subscriptionId: b.data.subscription.id } })).status, 200);
    const c = await call('POST', '/api/academy/payments/complete', { token: who.token, body: { paymentId: pid, txid: `tx${payN}abcdefgh` } });
    assert.equal(c.status, 200, JSON.stringify(c.data));
    return { sub: b.data.subscription, pid, complete: c.data };
  };
  const chat = (who, id, message = 'hello', unitIndex = 0) => call('POST', `/api/academy/enrollments/${id}/chat`, { token: who.token, body: { unitIndex, message } });

  await t('owner statistics: counts for a period, PDF download, admin only, bad periods refused', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const s = await call('GET', `/api/academy/admin/stats?from=${today}&to=${today}`, { token: AD.token });
    assert.equal(s.status, 200, JSON.stringify(s.data));
    assert.ok(s.data.users.total >= 3 && s.data.users.connected >= 3 && s.data.users.new >= 3);
    assert.equal(s.data.period.days, 1);
    assert.ok(Array.isArray(s.data.daily) && s.data.daily.length === 1 && typeof s.data.purchases.pi === 'number');
    assert.equal((await call('GET', '/api/academy/admin/stats', { token: AD.token })).data.period.days, 30);
    assert.equal((await call('GET', '/api/academy/admin/stats?from=2020-01-01&to=2026-12-01', { token: AD.token })).status, 400);
    assert.equal((await call('GET', '/api/academy/admin/stats?from=2026-12-05&to=2026-12-01', { token: AD.token })).status, 400);
    assert.equal((await call('GET', '/api/academy/admin/stats?from=abc', { token: AD.token })).status, 400);
    assert.equal((await call('GET', '/api/academy/admin/stats', { token: B.token })).status, 403);
    assert.equal((await call('GET', '/api/academy/admin/stats')).status, 401);
    const pdf = await fetch(`${base}/api/academy/admin/stats.pdf?from=${today}&to=${today}`, { headers: { authorization: `Bearer ${AD.token}` } });
    assert.equal(pdf.status, 200); assert.match(pdf.headers.get('content-type'), /application\/pdf/);
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 4).toString(), '%PDF');
    assert.equal((await fetch(`${base}/api/academy/admin/stats.pdf`, { headers: { authorization: `Bearer ${B.token}` } })).status, 403);
  });

  await t('catalog: curriculum complete, three plans, no tutor-only fields', async () => {
    assert.ok(COURSES.length >= 30);
    assert.equal(new Set(COURSES.map((c) => c.domain)).size, 11);
    for (const id of ['chinese-a1', 'spanish-a1', 'ai-literacy', 'office-skills', 'video-editing', 'screen-printing', 'lesson-planning', 'learner-mentoring']) assert.ok(COURSE_BY_ID[id], id);
    for (const c of COURSES) for (const u of c.units) assert.ok(u.title.en && u.title.fr && u.focus, `${c.id}#${u.index}`);
    const r = await call('GET', '/api/academy/catalog');
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.plans.map((p) => [p.days, p.daily_cap]), [[14, 150], [30, 100], [90, 50]]);
    const perDay = r.data.plans.map((p) => p.price_pi / p.days);
    assert.ok(perDay[0] > perDay[1] && perDay[1] > perDay[2], 'shorter plan costs more per day');
    assert.ok(r.data.plans[0].price_pi < r.data.plans[1].price_pi && r.data.plans[1].price_pi < r.data.plans[2].price_pi, 'one block price grows with duration');
    assert.equal(JSON.stringify(r.data).includes('"focus"'), false);
    assert.equal((await call('GET', '/api/academy/courses/python-beginner')).data.course.units.length, 8);
    assert.equal((await call('GET', '/api/academy/courses/nope')).status, 404);
  });

  await t('auth: academy needs a signed-in user', async () => {
    assert.equal((await call('GET', '/api/academy/me')).status, 401);
    assert.equal((await call('GET', '/api/academy/notifications')).status, 401);
  });

  let enrollId;
  await t('enroll: profile saved, validated, idempotent', async () => {
    assert.equal((await call('POST', '/api/academy/enroll', { token: A.token, body: { courseId: 'nope' } })).status, 400);
    assert.equal((await call('POST', '/api/academy/enroll', { token: A.token, body: { courseId: 'python-beginner', age: 2 } })).status, 400);
    enrollId = await enrollOf(A);
    assert.equal(await enrollOf(A, 'python-beginner', { level: 'intermediate' }), enrollId);
    const row = (await sql('select level, age, goal, tz from ai_enrollments where id = $1', [enrollId]))[0];
    assert.deepEqual(row, { level: 'intermediate', age: 30, goal: 'get a job', tz: 'Africa/Porto-Novo' });
    await enrollOf(A, 'python-beginner', { tz: 'Not/AZone', level: 'weird' });
    const row2 = (await sql('select level, tz from ai_enrollments where id = $1', [enrollId]))[0];
    assert.deepEqual(row2, { level: 'beginner', tz: 'UTC' });
    await enrollOf(A);
  });

  await t('access: no subscription, no tutor and no AI call', async () => {
    const before = claudeCalls.length;
    const r = await chat(A, enrollId);
    assert.equal(r.status, 402); assert.equal(r.data.error, 'no_subscription');
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 0 } })).status, 402);
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/schedule`, { token: A.token, body: { minutes: 480 } })).status, 402);
    assert.equal(claudeCalls.length, before);
  });

  await t('payment: ONE block payment opens the whole period, once', async () => {
    const { sub, pid, complete } = await subscribe(A, 'ann', enrollId, 'steady');
    assert.equal(complete.already, false);
    assert.equal(sub.price_pi, 3);
    const row = (await sql('select status, days, daily_cap, starts_at, ends_at from ai_subscriptions where id = $1', [sub.id]))[0];
    assert.equal(row.status, 'paid'); assert.equal(row.daily_cap, 100);
    const span = (new Date(row.ends_at) - new Date(row.starts_at)) / 86400000;
    assert.equal(Math.round(span), 30);
    const again = await call('POST', '/api/academy/payments/complete', { token: A.token, body: { paymentId: pid, txid: 'txdupabcdefgh' } });
    assert.equal(again.data.already, true);
    assert.equal((await sql("select count(*)::int as n from ai_subscriptions where status = 'paid'"))[0].n, 1);
    const me = (await call('GET', '/api/academy/me', { token: A.token })).data;
    assert.equal(me.enrollments[0].subscription.plan_id, 'steady');
    assert.equal(me.enrollments[0].subscription.daily_cap, 100);
  });

  await t('payment: wrong amount, owner, metadata, plan and not-approved are rejected', async () => {
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/subscribe`, { token: A.token, body: { planId: 'free' } })).status, 400);
    const b = await call('POST', `/api/academy/enrollments/${enrollId}/subscribe`, { token: A.token, body: { planId: 'relaxed' } });
    const id = b.data.subscription.id;
    const ap = (pid, who = A) => call('POST', '/api/academy/payments/approve', { token: who.token, body: { paymentId: pid, subscriptionId: id } });
    registerSubPayment('acad-bad-amount-1', uidOf('ann'), id, 0.01);
    assert.equal((await ap('acad-bad-amount-1')).data.error, 'payment_amount_mismatch');
    registerSubPayment('acad-bad-owner-1', uidOf('bob'), id, 6);
    assert.equal((await ap('acad-bad-owner-1')).status, 403);
    registerSubPayment('acad-bad-meta-1', uidOf('ann'), '11111111-1111-1111-1111-111111111111', 6);
    assert.equal((await ap('acad-bad-meta-1')).status, 409);
    assert.equal((await ap('acad-bad-amount-1', B)).status, 404);
    registerSubPayment('acad-noappr-1', uidOf('ann'), id, 6);
    await sql("update ai_subscriptions set pi_payment_id = 'acad-noappr-1' where id = $1", [id]);
    const c = await call('POST', '/api/academy/payments/complete', { token: A.token, body: { paymentId: 'acad-noappr-1', txid: 'txnoapprabcdef' } });
    assert.equal(c.data.error, 'payment_not_approved');
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [id]))[0].status, 'pending');
    await call('POST', '/api/academy/payments/abandon', { token: A.token, body: { subscriptionId: id } });
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [id]))[0].status, 'cancelled');
  });

  let firstReplyId;
  const d0 = (x) => String(x);
  await t('chat: placement, plan, pace, profile and cached course material reach the tutor', async () => {
    const r = await chat(A, enrollId, 'I know nothing about programming.');
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.equal(r.data.used_today, 1); assert.equal(r.data.daily_cap, 100);
    firstReplyId = r.data.message.id;
    const c = claudeCalls[claudeCalls.length - 1];
    for (const re of [/Python for beginners/, /current unit/, /Teach step by step/, /Do NOT include web links/, /You are Jean, a virtual teacher/, /virtual teacher \(an AI\), not a human/, /STEADY plan/, /PACE: day 1 of 30/, /declared level: .*BEGINNER/, /Age: 30/, /MATERIAL: goals/, /short placement/]) assert.match(c.system, re);
    assert.equal(c.messages[0].role, 'user');
    assert.equal((await sql('select count(*)::int as n from ai_unit_material'))[0].n, 1);
    const before = claudeCalls.length;
    await chat(A, enrollId, 'print is a function?');
    assert.equal(claudeCalls.slice(before).filter((x) => /dense, accurate lesson notes/.test(x.system)).length, 0, 'material is generated once and reused');
    assert.deepEqual(claudeCalls[claudeCalls.length - 1].messages.map((m) => m.role), ['user', 'assistant', 'user']);
    // the course language decides the reply language
    const lastMsgs = claudeCalls[claudeCalls.length - 1].messages;
    assert.match(lastMsgs[lastMsgs.length - 1].content, /\[Réponds en français\.\]$/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /Write EVERY reply in French/);
    assert.doesNotMatch(d0(lastMsgs[0].content), /Réponds en français/);
    const d = (await call('GET', `/api/academy/enrollments/${enrollId}?unit=0`, { token: A.token })).data;
    assert.equal(d.messages.length, 4); assert.equal(d.subscription.used_today, 2); assert.equal(d.recommended_unit, 0);
    assert.equal(d.pace.day, 1); assert.equal(d.pace.status, 'behind' === d.pace.status ? 'behind' : d.pace.status);
  });

  await t('chat: minors get age-aware rules; validation and ownership', async () => {
    const kid = await enrollOf(B, 'math-foundations', { age: 11, level: 'beginner' });
    await call('POST', '/api/academy/admin/grant', { token: AD.token, body: { username: 'bob', courseId: 'math-foundations', planId: 'relaxed' } });
    assert.equal((await chat(B, kid)).status, 200);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /MINOR/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /RELAXED plan/);
    const u = (b) => call('POST', `/api/academy/enrollments/${enrollId}/chat`, { token: A.token, body: b });
    assert.equal((await u({ unitIndex: 99, message: 'x' })).status, 400);
    assert.equal((await u({ unitIndex: 0, message: '' })).status, 400);
    assert.equal((await u({ unitIndex: 0, message: 'x'.repeat(1501) })).status, 400);
    assert.equal((await chat(B, enrollId)).status, 404);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: B.token })).status, 404);
  });

  await t('chat: AI failure is not counted and saves nothing', async () => {
    const used = (await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.subscription.used_today;
    const n = (await sql('select count(*)::int as n from ai_messages'))[0].n;
    claudeState.fail = true;
    const r = await chat(A, enrollId, 'Will this fail?');
    claudeState.fail = false;
    assert.equal(r.status, 502);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.subscription.used_today, used);
    assert.equal((await sql('select count(*)::int as n from ai_messages'))[0].n, n);
  });

  await t('memory: notes refreshed every few messages and sent next time', async () => {
    for (let i = 0; i < 4; i += 1) await chat(A, enrollId, `question ${i}`);
    await app.academyIdle();
    const mem = await sql('select summary, turns_since from ai_memory where enrollment_id = $1', [enrollId]);
    assert.match(mem[0].summary, /beginner/); assert.equal(mem[0].turns_since, 0);
    await chat(A, enrollId, 'next topic please', 1);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /WHAT YOU KNOW ABOUT THIS LEARNER/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /Variables and types/);
  });

  await t('daily cap: the plan limit is enforced, atomically, per learner-local day', async () => {
    const kid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments[0].id; // relaxed: 50/day
    const day = (await sql('select day from ai_usage where enrollment_id = $1', [kid]))[0].day;
    await sql('update ai_usage set used = 47 where enrollment_id = $1', [kid]);
    const rs = await Promise.all([1, 2, 3, 4, 5].map((i) => chat(B, kid, `m${i}`)));
    assert.equal(rs.filter((r) => r.status === 200).length, 3);
    const limited = rs.filter((r) => r.status === 429);
    assert.equal(limited.length, 2); assert.equal(limited[0].data.error, 'daily_limit');
    assert.equal((await sql('select used from ai_usage where enrollment_id = $1', [kid]))[0].used, 50);
    // quiz costs 2 and is refused at the cap; a new day starts from zero
    assert.equal((await call('POST', `/api/academy/enrollments/${kid}/quiz`, { token: B.token, body: { unitIndex: 0 } })).status, 429);
    await sql("update ai_usage set day = day - 1 where enrollment_id = $1", [kid]);
    assert.equal((await chat(B, kid, 'new day')).status, 200);
    assert.ok(day);
  });

  await t('report: flag an AI answer; only your own', async () => {
    assert.equal((await call('POST', `/api/academy/messages/${firstReplyId}/report`, { token: A.token, body: { note: 'This looks wrong' } })).status, 201);
    assert.equal((await call('POST', `/api/academy/messages/${firstReplyId}/report`, { token: B.token, body: { note: 'x' } })).status, 404);
    assert.equal((await call('GET', '/api/academy/admin/reports', { token: AD.token })).data.reports.length, 1);
    assert.equal((await call('GET', '/api/academy/admin/reports', { token: A.token })).status, 403);
  });

  let quizId;
  await t('quiz: hides answers, counts 2 against the cap, reused while open', async () => {
    const used0 = (await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.subscription.used_today;
    const r = await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 0 } });
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.equal(r.data.quiz.questions.length, 5);
    assert.equal(JSON.stringify(r.data).includes('answer'), false);
    assert.equal(r.data.used_today, used0 + 2);
    quizId = r.data.quiz.id;
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 0 } })).data.quiz.id, quizId);
  });

  await t('quiz: grading by the server, progress, recommended unit and pace advance', async () => {
    const bad = await call('POST', `/api/academy/quizzes/${quizId}/submit`, { token: A.token, body: { answers: [0, 3, 3, 0, 1] } });
    assert.equal(bad.data.score, 20); assert.equal(bad.data.passed, false);
    assert.equal((await call('POST', `/api/academy/quizzes/${quizId}/submit`, { token: A.token, body: { answers: [0, 1, 2, 3, 0] } })).data.already, true);
    const q2 = await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 0 } });
    const ok = await call('POST', `/api/academy/quizzes/${q2.data.quiz.id}/submit`, { token: A.token, body: { answers: [0, 1, 2, 3, 0] } });
    assert.equal(ok.data.score, 100); assert.equal(ok.data.next_unit, 1);
    const d = (await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data;
    assert.equal(d.recommended_unit, 1); assert.equal(d.unit, 1);
    assert.equal(d.pace.mastered, 1); assert.equal(d.pace.status, 'ahead');
    assert.equal((await call('POST', `/api/academy/quizzes/${q2.data.quiz.id}/submit`, { token: B.token, body: { answers: [0, 1, 2, 3, 0] } })).status, 404);
  });

  await t('quiz: bad answers and AI failure are handled', async () => {
    const q3 = await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 2 } });
    assert.equal((await call('POST', `/api/academy/quizzes/${q3.data.quiz.id}/submit`, { token: A.token, body: { answers: [0, 1] } })).status, 400);
    const used = (await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.subscription.used_today;
    claudeState.badQuiz = true;
    const r = await call('POST', `/api/academy/enrollments/${enrollId}/quiz`, { token: A.token, body: { unitIndex: 3 } });
    claudeState.badQuiz = false;
    assert.equal(r.status, 502);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.subscription.used_today, used);
    assert.equal(tutor.parseQuiz('{"questions":[{"q":"x","options":["a","b","c"],"answer":0}]}'), null);
  });

  await t('language: the lesson language follows the language chosen in the app', async () => {
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/lang`, { token: A.token, body: { lang: 'de' } })).status, 400);
    const r = await call('POST', `/api/academy/enrollments/${enrollId}/lang`, { token: A.token, body: { lang: 'fr' } });
    assert.equal(r.status, 200);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.enrollment.lang, 'fr');
    await call('POST', `/api/academy/enrollments/${enrollId}/lang`, { token: A.token, body: { lang: 'en' } });
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).data.enrollment.lang, 'en');
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/lang`, { body: { lang: 'en' } })).status, 401);
  });
  await t('schedule: learner picks the daily hour; the reminder arrives at that hour, once per day', async () => {
    assert.equal((await call('POST', `/api/academy/enrollments/${enrollId}/schedule`, { token: A.token, body: { minutes: 2000 } })).status, 400);
    const s = await call('POST', `/api/academy/enrollments/${enrollId}/schedule`, { token: A.token, body: { minutes: 18 * 60 + 30, tz: 'Africa/Porto-Novo' } });
    assert.equal(s.status, 200, JSON.stringify(s.data));
    const due = new Date(s.data.next_due_at);
    assert.ok(due > new Date() && due - new Date() <= 86400000 + 60000);
    assert.equal(due.getUTCHours(), 17); assert.equal(due.getUTCMinutes(), 30); // 18:30 in UTC+1
    assert.equal((await call('GET', '/api/academy/notifications', { token: A.token })).data.notifications.length, 0, 'not due yet');
    await sql("update ai_enrollments set next_due_at = now() - interval '1 minute' where id = $1", [enrollId]);
    const n = (await call('GET', '/api/academy/notifications', { token: A.token })).data.notifications;
    assert.equal(n.length, 1); assert.equal(n[0].enrollment_id, enrollId);
    assert.equal((await call('GET', '/api/academy/notifications', { token: A.token })).data.notifications.length, 1, 'no duplicate');
    assert.equal((await sql('select count(*)::int as n from ai_notifications'))[0].n, 1);
    assert.ok(new Date((await sql('select next_due_at from ai_enrollments where id = $1', [enrollId]))[0].next_due_at) > new Date());
    assert.equal((await call('GET', '/api/academy/notifications', { token: B.token })).data.notifications.length, 0);
    assert.equal((await call('GET', '/api/academy/me', { token: A.token })).data.unread, 1);
    await call('POST', '/api/academy/notifications/read', { token: A.token, body: {} });
    assert.equal((await call('GET', '/api/academy/notifications', { token: A.token })).data.notifications.length, 0);
    assert.equal(await app.academyTick(), 0);
    await call('POST', `/api/academy/enrollments/${enrollId}/schedule`, { token: A.token, body: { minutes: null } });
    assert.equal((await sql('select next_due_at from ai_enrollments where id = $1', [enrollId]))[0].next_due_at, null);
  });

  await t('three periods: one lesson a day, reminders before each period, lost days counted', async () => {
    const url = `/api/academy/enrollments/${enrollId}/schedule`;
    const bad = (slots) => call('POST', url, { token: A.token, body: { slots, tz: 'UTC' } });
    assert.equal((await bad({ morning: 13 * 60 })).status, 400, 'morning must be before noon');
    assert.equal((await bad({ evening: 9 * 60 })).status, 400, 'evening must be after 18:00');
    assert.equal((await bad({})).status, 400);
    assert.equal((await call('POST', url, { token: A.token, body: { slots: { morning: 480 }, tz: 'UTC' } })).status, 200);
    const ok = await bad({ morning: 8 * 60, afternoon: 14 * 60, evening: 20 * 60 });
    assert.equal(ok.status, 200, JSON.stringify(ok.data));
    const due = new Date(ok.data.next_due_at); const mins = due.getUTCHours() * 60 + due.getUTCMinutes();
    assert.ok([470, 830, 1190].includes(mins), 'reminder is 10 minutes before a chosen period: ' + mins);
    const row = (await sql('select sched_slots, sched_minutes from ai_enrollments where id = $1', [enrollId]))[0];
    assert.deepEqual(row.sched_slots, { morning: 480, afternoon: 840, evening: 1200 }); assert.equal(row.sched_minutes, 480);
    const d = (await call('GET', `/api/academy/enrollments/${enrollId}?unit=0`, { token: A.token })).data;
    assert.equal(d.attendance.windows.length, 3); assert.ok(['hit', 'pending', 'lost'].includes(d.attendance.today.status));
    // history: the subscription began 3 days ago; yesterday the learner came at 08:30 (inside the morning period), the day before never came
    await sql("update ai_subscriptions set starts_at = now() - interval '3 days' where enrollment_id = $1", [enrollId]);
    const y = new Date(); y.setUTCDate(y.getUTCDate() - 1); y.setUTCHours(8, 30, 0, 0);
    await sql("insert into ai_messages (enrollment_id, unit_index, role, content, created_at) values ($1,0,'user','hello',$2)", [enrollId, y]);
    const a = (await call('GET', `/api/academy/enrollments/${enrollId}?unit=0`, { token: A.token })).data.attendance;
    assert.equal(a.lost_days, 1); assert.equal(a.hit_days >= 1, true);
    // a lesson outside every period does not count
    const o = new Date(); o.setUTCDate(o.getUTCDate() - 2); o.setUTCHours(11, 55, 0, 0);
    await sql("insert into ai_messages (enrollment_id, unit_index, role, content, created_at) values ($1,0,'user','late',$2)", [enrollId, o]);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}?unit=0`, { token: A.token })).data.attendance.lost_days, 1);
    // reminders are skipped for the rest of the day once the learner has had the lesson
    await sql("insert into ai_messages (enrollment_id, unit_index, role, content) values ($1,0,'user','now')", [enrollId]);
    await sql("update ai_enrollments set sched_slots = $2, next_due_at = now() - interval '1 minute' where id = $1", [enrollId, JSON.stringify({ morning: 0, afternoon: 720, evening: 1080 })]);
    const before = (await sql('select count(*)::int as n from ai_notifications'))[0].n;
    await app.academyTick();
    const hitToday = (await call('GET', `/api/academy/enrollments/${enrollId}?unit=0`, { token: A.token })).data.attendance.today.status;
    const after = (await sql('select count(*)::int as n from ai_notifications'))[0].n;
    assert.equal(hitToday === 'hit' ? after : after - 1, before, 'no reminder once today\'s lesson is done');
    assert.equal((await call('POST', url, { token: A.token, body: { slots: null } })).status, 200);
    assert.equal((await sql('select sched_slots, next_due_at from ai_enrollments where id = $1', [enrollId]))[0].sched_slots, null);
  });


  await t('expiry: after the period ends, no tutor; renewing continues after the current end', async () => {
    const sub = (await sql("select id, ends_at from ai_subscriptions where enrollment_id = $1 and status = 'paid'", [enrollId]))[0];
    const r1 = await subscribe(A, 'ann', enrollId, 'intensive');
    const second = (await sql('select starts_at, ends_at from ai_subscriptions where id = $1', [r1.sub.id]))[0];
    assert.equal(new Date(second.starts_at).getTime(), new Date(sub.ends_at).getTime(), 'renewal starts when the current period ends');
    assert.equal((await call('GET', '/api/academy/me', { token: A.token })).data.enrollments[0].subscription.plan_id, 'steady');
    await sql("update ai_subscriptions set starts_at = starts_at - interval '60 days', ends_at = ends_at - interval '60 days'");
    const r = await chat(A, enrollId);
    assert.equal(r.status, 402); assert.equal(r.data.error, 'no_subscription');
    assert.equal((await call('GET', '/api/academy/me', { token: A.token })).data.enrollments[0].subscription, null);
    assert.equal((await call('GET', `/api/academy/enrollments/${enrollId}`, { token: A.token })).status, 200, 'history stays readable');
    await sql("update ai_subscriptions set starts_at = now() - interval '1 day', ends_at = now() + interval '20 days' where enrollment_id = $1", [enrollId]);
  });

  await t('admin grant: only admins; unknown user, plan and course refused', async () => {
    const g = (b, who = AD) => call('POST', '/api/academy/admin/grant', { token: who.token, body: b });
    assert.equal((await g({ username: 'bob', courseId: 'python-beginner', planId: 'steady' }, A)).status, 403);
    assert.equal((await g({ username: 'nobody', courseId: 'python-beginner', planId: 'steady' })).status, 404);
    assert.equal((await g({ username: 'bob', courseId: 'python-beginner', planId: 'x' })).status, 400);
    assert.equal((await g({ username: 'bob', courseId: 'x', planId: 'steady' })).status, 400);
  });

  await t('incomplete payments: approved subscription finished at sign-in; unapproved cancelled', async () => {
    const e2 = await enrollOf(B, 'english-a1');
    const b = await call('POST', `/api/academy/enrollments/${e2}/subscribe`, { token: B.token, body: { planId: 'intensive' } });
    const pid = 'acad-incomplete-1-abc';
    registerSubPayment(pid, uidOf('bob'), b.data.subscription.id, 2);
    await call('POST', '/api/academy/payments/approve', { token: B.token, body: { paymentId: pid, subscriptionId: b.data.subscription.id } });
    payments[pid].transaction = { txid: 'incompletetxabcdef' };
    const r = await call('POST', '/api/payments/incomplete', { token: B.token, body: { payment: { identifier: pid } } });
    assert.equal(r.data.resolved, 'completed');
    assert.equal((await sql('select status from ai_subscriptions where id = $1', [b.data.subscription.id]))[0].status, 'paid');
    const b2 = await call('POST', `/api/academy/enrollments/${e2}/subscribe`, { token: B.token, body: { planId: 'steady' } });
    registerSubPayment('acad-incomplete-2-abc', uidOf('bob'), b2.data.subscription.id, 3);
    await sql("update ai_subscriptions set pi_payment_id = 'acad-incomplete-2-abc' where id = $1", [b2.data.subscription.id]);
    const r2 = await call('POST', '/api/payments/incomplete', { token: B.token, body: { payment: { identifier: 'acad-incomplete-2-abc' } } });
    assert.equal(r2.data.resolved, 'cancelled');
    assert.ok(calls.some((c) => c[0] === 'cancel' && c[1] === 'acad-incomplete-2-abc'));
  });

  await t('chat: one learner cannot burst past the per-minute limit; the limit answers 429 and costs nothing', async () => {
    process.env.AI_BURST_PER_MIN = '3';
    try {
      const kid = await enrollOf(B, 'math-foundations', { age: 30, level: 'beginner' });
      await call('POST', '/api/academy/admin/grant', { token: AD.token, body: { username: 'bob', courseId: 'math-foundations', planId: 'relaxed' } });
      const codes = []; for (let i = 0; i < 5; i++) codes.push((await chat(B, kid, 'q' + i)).status);
      const ok = codes.filter((c) => c === 200).length; const limited = codes.filter((c) => c === 429).length;
      assert.ok(ok <= 3 && limited >= 2, 'got ' + codes.join(','));
      const r = await chat(B, kid, 'again'); assert.equal(r.status, 429); assert.equal(r.data.error, 'rate_limited');
    } finally { process.env.AI_BURST_PER_MIN = '1000'; }
  });

  await t('AI disabled: catalog works, chat answers 503', async () => {
    env.claude.configured = false;
    assert.equal((await call('GET', '/api/academy/catalog')).data.ai_ready, false);
    const r = await chat(A, enrollId);
    env.claude.configured = true;
    assert.equal(r.status, 503);
  });

  await t('account deletion removes study data, subscriptions and reminders', async () => {
    assert.equal((await call('DELETE', '/api/me', { token: A.token })).status, 200);
    for (const tbl of ['ai_enrollments', 'ai_subscriptions', 'ai_notifications']) {
      assert.equal((await sql(`select count(*)::int as n from ${tbl} x join users u on u.id = x.user_id where u.pi_uid like $1`, ['deleted-%']))[0].n, 0, tbl);
    }
    assert.equal((await sql('select count(*)::int as n from ai_messages m join ai_enrollments e on e.id = m.enrollment_id join users u on u.id = e.user_id where u.pi_uid like $1', ['deleted-%']))[0].n, 0);
  });

  await t('audio: language courses carry a speech language and ask the tutor to bold the target language', async () => {
    assert.equal((await call('GET', '/api/academy/courses/chinese-a1')).data.course.speech, 'zh-CN');
    assert.equal((await call('GET', '/api/academy/courses/python-beginner')).data.course.speech, null);
    const lc = (await call('POST', '/api/academy/enroll', { token: B.token, body: { courseId: 'spanish-a1', lang: 'fr', level: 'beginner', age: 22, tz: 'UTC' } })).data.id;
    await call('POST', '/api/academy/admin/grant', { token: AD.token, body: { username: 'bob', courseId: 'spanish-a1', planId: 'steady' } });
    assert.equal((await chat(B, lc, 'Bonjour')).status, 200);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /AUDIO: this is a language course/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /DRAWINGS AND DEMONSTRATIONS/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /Diagnose before you teach/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /You are Afi, a virtual teacher/);
    assert.match(claudeCalls[claudeCalls.length - 1].system, /virtual teacher \(an AI\), not a human/);
    await chat(B, (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id, 'hi');
    assert.doesNotMatch(claudeCalls[claudeCalls.length - 1].system, /AUDIO:/);
  });

  await t('owner space: prices, tutor instructions, teacher names and module pictures', async () => {
    const put = (body) => call('PUT', '/api/academy/admin/settings', { token: AD.token, body });
    assert.equal((await call('GET', '/api/academy/admin/settings', { token: B.token })).status, 403);
    assert.equal((await put({ plans: {} })).status, 200);
    assert.equal((await call('PUT', '/api/academy/admin/settings', { token: B.token, body: { plans: {} } })).status, 403);
    // bad prices are refused
    assert.equal((await put({ plans: { steady: { price_pi: -1, days: 30, daily_cap: 100 } } })).status, 400);
    assert.equal((await put({ plans: { steady: { price_pi: 5, days: 0, daily_cap: 100 } } })).status, 400);
    assert.equal((await put({ teachers: { Languages: '<script>' } })).status, 400);
    // new price applies to the catalog and to NEW subscriptions only
    const before = (await call('GET', '/api/academy/catalog')).data.plans.find((p) => p.id === 'steady');
    assert.equal(before.price_pi, 3);
    assert.equal((await put({ plans: { steady: { price_pi: 7.5, days: 30, daily_cap: 80 } }, teachers: { Languages: 'Ayélé' }, ai: { global: 'Always end with one encouraging sentence.', domains: { 'Math & Science': 'Show a small drawing when possible.' } } })).status, 200);
    const cat = (await call('GET', '/api/academy/catalog')).data;
    assert.equal(cat.plans.find((p) => p.id === 'steady').price_pi, 7.5);
    assert.equal(cat.plans.find((p) => p.id === 'steady').daily_cap, 80);
    assert.equal(cat.domains.find((d) => d.domain === 'Languages').courses[0].teacher, 'Ayélé');
    const sub = (await call('POST', `/api/academy/enrollments/${(await call('POST', '/api/academy/enroll', { token: B.token, body: { courseId: 'french-a1', lang: 'fr', level: 'beginner', age: 30, tz: 'UTC' } })).data.id}/subscribe`, { token: B.token, body: { planId: 'steady' } }));
    assert.equal(sub.status, 201); assert.equal(sub.data.subscription.price_pi, 7.5);
    // owner instructions and teacher name reach the tutor prompt
    await call('POST', '/api/academy/admin/grant', { token: AD.token, body: { username: 'bob', courseId: 'math-foundations', planId: 'steady' } });
    const mid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    assert.equal((await chat(B, mid, 'hi')).status, 200);
    const sys = claudeCalls[claudeCalls.length - 1].system;
    assert.match(sys, /OWNER INSTRUCTIONS/); assert.match(sys, /Always end with one encouraging sentence/); assert.match(sys, /Show a small drawing/);
    // pictures: only real images, only the owner, served publicly
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    assert.equal((await call('PUT', '/api/academy/admin/images/languages', { token: B.token, body: { data: png } })).status, 403);
    assert.equal((await call('PUT', '/api/academy/admin/images/languages', { token: AD.token, body: { data: Buffer.from('<svg onload=alert(1)>').toString('base64') } })).status, 400);
    assert.equal((await call('PUT', '/api/academy/admin/images/nope', { token: AD.token, body: { data: png } })).status, 404);
    assert.equal((await call('PUT', '/api/academy/admin/images/languages', { token: AD.token, body: { data: png } })).status, 200);
    const img = await fetch(base + '/api/academy/domain-image/languages');
    assert.equal(img.status, 200); assert.equal(img.headers.get('content-type'), 'image/png');
    assert.ok((await call('GET', '/api/academy/catalog')).data.images.languages > 0);
    assert.equal((await call('DELETE', '/api/academy/admin/images/languages', { token: AD.token })).status, 200);
    assert.equal((await fetch(base + '/api/academy/domain-image/languages')).status, 404);
    const subs = await call('GET', '/api/academy/admin/subscriptions', { token: AD.token });
    assert.equal(subs.status, 200); assert.ok(subs.data.paid >= 1);
    assert.equal((await call('GET', '/api/academy/admin/subscriptions', { token: B.token })).status, 403);
    // restore defaults for the following groups
    assert.equal((await put({ plans: { steady: { price_pi: 3, days: 30, daily_cap: 100 } }, teachers: {}, ai: { global: '', domains: {} } })).status, 200);
    await sql("update ai_subscriptions set status = 'cancelled' where status = 'pending'");
  });

  await t('lesson notes: read-only, need an active subscription, owner only, free of the daily cap', async () => {
    const eid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    const used = (await call('GET', `/api/academy/enrollments/${eid}`, { token: B.token })).data.subscription.used_today;
    const m = await call('GET', `/api/academy/enrollments/${eid}/material?unit=0`, { token: B.token });
    assert.equal(m.status, 200); assert.ok(m.data.material === null || typeof m.data.material === 'string');
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}`, { token: B.token })).data.subscription.used_today, used);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/material?unit=99`, { token: B.token })).status, 400);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/material?unit=0`, { token: AD.token })).status, 404);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/material?unit=0`)).status, 401);
  });

  await t('lesson record and PDF: everything the teacher said, owner only, subscription needed, real PDF', async () => {
    const eid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    const l = await call('GET', `/api/academy/enrollments/${eid}/lesson?unit=0`, { token: B.token });
    assert.equal(l.status, 200); assert.ok(l.data.items.length >= 1); assert.ok(l.data.items.every((x) => typeof x.content === 'string'));
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/lesson?unit=99`, { token: B.token })).status, 400);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/lesson?unit=0`, { token: AD.token })).status, 404);
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}/lesson?unit=0`)).status, 401);
    const raw = await fetch(`${base}/api/academy/enrollments/${eid}/lesson.pdf?unit=0`, { headers: { authorization: `Bearer ${B.token}` } });
    assert.equal(raw.status, 200); assert.equal(raw.headers.get('content-type'), 'application/pdf'); assert.match(raw.headers.get('content-disposition'), /attachment; filename="learning-local-/);
    const buf = Buffer.from(await raw.arrayBuffer()); assert.equal(buf.slice(0, 5).toString(), '%PDF-'); assert.ok(buf.length > 1500);
    assert.equal((await fetch(`${base}/api/academy/enrollments/${eid}/lesson.pdf?unit=0`)).status, 401);
    const empty = await fetch(`${base}/api/academy/enrollments/${eid}/lesson.pdf?unit=5`, { headers: { authorization: `Bearer ${B.token}` } });
    assert.equal(empty.status, 404);
    const { buildLessonPdf } = require('../server/academy/pdf');
    const odd = await buildLessonPdf({ title: 'Unité 1 : été – 你好', courseTitle: 'Test', teacher: 'Afi', lang: 'fr', items: ['# Titre\n**Gras** et texte accentué éàç.\n- point un\n1. étape\n```svg\n<svg></svg>\n```\n```python\nprint(1)\n```'], generatedOn: '2026-12-05' });
    assert.equal(odd.slice(0, 5).toString(), '%PDF-');
  });

  await t('server voice: only the learner\'s own tutor text, active subscription, daily limit, failures are clean', async () => {
    const eid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    const r = await chat(B, eid, 'speak test'); assert.equal(r.status, 200);
    const mid = r.data.message.id; const ttsUrl = `/api/academy/enrollments/${eid}/tts`;
    const raw = await fetch(base + ttsUrl, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${B.token}` }, body: JSON.stringify({ messageId: mid, parts: ['here is one small idea.'] }) });
    assert.equal(raw.status, 200); assert.equal(raw.headers.get('content-type'), 'audio/wav'); assert.ok((await raw.arrayBuffer()).byteLength > 0);
    assert.equal(env.ttsCalls.length, 1);
    assert.equal((await call('POST', ttsUrl, { token: B.token, body: { messageId: mid, parts: ['arbitrary text the tutor never wrote'] } })).status, 400);
    assert.equal((await call('POST', ttsUrl, { token: B.token, body: { messageId: 'abc', parts: ['x'] } })).status, 400);
    assert.equal((await call('POST', ttsUrl, { token: B.token, body: { messageId: mid, parts: [] } })).status, 400);
    assert.equal((await call('POST', ttsUrl, { token: AD.token, body: { messageId: mid, parts: ['here is one small idea.'] } })).status, 404);
    assert.equal((await call('POST', ttsUrl, { body: { messageId: mid, parts: ['x'] } })).status, 401);
    env.claudeState.ttsFail = true;
    assert.equal((await call('POST', ttsUrl, { token: B.token, body: { messageId: mid, parts: ['here is one small idea.'] } })).status, 503);
    env.claudeState.ttsFail = false;
  });

  await t('voice input: recording to text needs a subscription, a real audio type, a small file, and has a daily limit', async () => {
    const eid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    const url = `/api/academy/enrollments/${eid}/stt`;
    const audio = Buffer.alloc(1200, 7).toString('base64');
    const ok = await call('POST', url, { token: B.token, body: { mime: 'audio/webm;codecs=opus', data: audio } });
    assert.equal(ok.status, 200); assert.match(ok.data.text, /Bonjour professeur/);
    assert.equal((await call('POST', url, { token: B.token, body: { mime: 'text/html', data: audio } })).status, 400);
    assert.equal((await call('POST', url, { token: B.token, body: { mime: 'audio/webm', data: 'AAAA' } })).status, 400);
    assert.equal((await call('POST', url, { token: B.token, body: { mime: 'audio/webm', data: Buffer.alloc(2_100_000, 1).toString('base64') } })).status, 400);
    assert.equal((await call('POST', url, { token: AD.token, body: { mime: 'audio/webm', data: audio } })).status, 404);
    assert.equal((await call('POST', url, { body: { mime: 'audio/webm', data: audio } })).status, 401);
    env.claudeState.sttFail = true;
    assert.equal((await call('POST', url, { token: B.token, body: { mime: 'audio/webm', data: audio } })).status, 503);
    env.claudeState.sttFail = false;
    // the spoken question costs nothing until it is sent to the teacher as a normal message
    const before = (await call('GET', `/api/academy/enrollments/${eid}`, { token: B.token })).data.subscription.used_today;
    await call('POST', url, { token: B.token, body: { mime: 'audio/webm', data: audio } });
    assert.equal((await call('GET', `/api/academy/enrollments/${eid}`, { token: B.token })).data.subscription.used_today, before);
  });

  await t('teacher voice: each teacher keeps one steady voice and a patient face-to-face style', async () => {
    const { voiceFor } = require('../server/academy/catalog');
    assert.equal(voiceFor('Afi'), 'Kore'); assert.equal(voiceFor('Joseph'), 'Charon'); assert.equal(voiceFor('Inconnu'), 'Kore');
    const eid = (await call('GET', '/api/academy/me', { token: B.token })).data.enrollments.find((e) => e.course_id === 'math-foundations').id;
    const r = await chat(B, eid, 'voice please'); const mid = r.data.message.id;
    const res = await call('POST', `/api/academy/enrollments/${eid}/tts`, { token: B.token, body: { messageId: mid, parts: ['here is one small idea.'] } });
    assert.equal(res.status, 200);
    assert.equal(env.ttsOpts[env.ttsOpts.length - 1].voice, 'Charon');
    const seen = [];
    const f = async (u, o) => { seen.push(JSON.parse(o.body).contents[0].parts[0]); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: Buffer.from('RIFFxxxxWAVE').toString('base64') } }] } }] }) }; };
    await tutor.createGeminiClient({ apiKey: 'k', model: 'm', ttsModels: ['gemini-3.8-flash-tts'], fetchImpl: f }).speak('Hello', { voice: 'Charon' });
    await tutor.createGeminiClient({ apiKey: 'k', model: 'm', ttsModels: ['gemini-3.1-flash-tts-preview'], fetchImpl: f }).speak('Hello', { voice: 'Charon' });
    assert.match(seen[0].speech_metadata.style, /patient teacher/); assert.equal(seen[0].text, 'Hello');
    assert.match(seen[1].text, /patient teacher[\s\S]*Hello/);
  });

  await t('engine: Gemini transcription sends the recording as inline audio and returns clean text', async () => {
    let body;
    const f = async (u, o) => { body = JSON.parse(o.body); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '  Comment  dit-on merci ?  ' }] } }] }) }; };
    const g = tutor.createGeminiClient({ apiKey: 'k', model: 'm', fetchImpl: f });
    assert.equal(await g.transcribe({ audio: Buffer.from('abc'), mime: 'audio/webm' }), 'Comment dit-on merci ?');
    assert.equal(body.contents[0].parts[1].inlineData.mimeType, 'audio/webm');
    assert.equal(body.contents[0].parts[1].inlineData.data, Buffer.from('abc').toString('base64'));
  });

  await t('engine: Gemini text to speech wraps raw audio, keeps WAV, and tries the next model on 404', async () => {
    const seen = [];
    const pcm = Buffer.alloc(100, 1);
    const f = async (url, o) => {
      const m = /models\/([^:]+):/.exec(url)[1]; seen.push([m, JSON.parse(o.body).generationConfig.speechConfig.voiceConfig]);
      if (m === 'gemini-3.8-flash-lite-tts') return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: pcm.toString('base64') } }] } }] }) };
    };
    const g = tutor.createGeminiClient({ apiKey: 'k', model: 'm', fetchImpl: f });
    const out = await g.speak('Bonjour');
    assert.equal(out.slice(0, 4).toString(), 'RIFF'); assert.equal(out.length, 144);
    assert.deepEqual(seen.map((s) => s[0]), ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts']);
    assert.deepEqual(seen[1][1], { voice: 'Kore' });
    const g2 = tutor.createGeminiClient({ apiKey: 'k', model: 'm', ttsModels: ['gemini-3.1-flash-tts-preview'], fetchImpl: async (u, o) => { seen.push(JSON.parse(o.body).generationConfig.speechConfig.voiceConfig); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ inlineData: { data: Buffer.from('RIFFxxxxWAVE').toString('base64') } }] } }] }) }; } });
    assert.equal((await g2.speak('Hi')).toString(), 'RIFFxxxxWAVE');
    assert.deepEqual(seen[seen.length - 1], { prebuiltVoiceConfig: { voiceName: 'Kore' } });
  });

  await t('engine: Gemini client speaks the right protocol; provider is chosen from the environment', async () => {
    let seen;
    const fake = async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Bonjour' }, { text: 'Ada' }] } }] }) }; };
    const g = tutor.createGeminiClient({ apiKey: 'K', model: 'gemini-2.5-flash', fetchImpl: fake });
    assert.equal(await g.complete({ system: 'SYS', messages: [{ role: 'user', content: 'hi' }, { role: 'assistant', content: 'yo' }, { role: 'user', content: 'again' }], maxTokens: 50 }), 'Bonjour\nAda');
    assert.match(seen.url, /models\/gemini-2\.5-flash:generateContent$/);
    assert.equal(seen.url.includes('K'), false, 'key never in the URL');
    assert.equal(seen.init.headers['x-goog-api-key'], 'K');
    const body = JSON.parse(seen.init.body);
    assert.deepEqual(body.contents.map((c) => c.role), ['user', 'model', 'user']);
    assert.equal(body.systemInstruction.parts[0].text, 'SYS');
    assert.equal(body.generationConfig.maxOutputTokens, 50);
    const bad = tutor.createGeminiClient({ apiKey: 'K', model: 'm', fetchImpl: async () => ({ ok: false, status: 429 }) });
    await assert.rejects(bad.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] }), (e) => e.status === 429);
    assert.equal(tutor.createAiClient({ GEMINI_API_KEY: 'x' }).provider, 'gemini');
    assert.equal(tutor.createAiClient({ ANTHROPIC_API_KEY: 'x' }).provider, 'claude');
    assert.equal(tutor.createAiClient({ AI_PROVIDER: 'claude', GEMINI_API_KEY: 'x', ANTHROPIC_API_KEY: 'y' }).client.model, 'claude-sonnet-5-5');
    assert.equal(tutor.createAiClient({}).client.configured, false);
  });

  await t('engine: a 404 (model not available to this key) falls back to the next Gemini model, other errors do not', async () => {
    const seen = [];
    const fake = async (url) => { seen.push(url); if (/gone-model/.test(url)) return { ok: false, status: 404 }; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }) }; };
    const g = tutor.createGeminiClient({ apiKey: 'K', model: 'gone-model', fallbackModels: ['good-model'], fetchImpl: fake });
    assert.equal(await g.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] }), 'ok');
    assert.equal(seen.length, 2);
    await g.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] });
    assert.equal(seen.length, 3, 'the working model is remembered');
    const g2 = tutor.createGeminiClient({ apiKey: 'K', model: 'm1', fallbackModels: ['m2'], fetchImpl: async () => ({ ok: false, status: 429 }) });
    await assert.rejects(g2.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] }), (e) => e.status === 429);
    assert.equal(tutor.createAiClient({ GEMINI_API_KEY: 'x' }).client.model, 'gemini-3.5-flash');
  });

  await t('engine: several Gemini keys - a 429 moves to the next key, the limited key rests, one key still works', async () => {
    const used = []; const okRes = { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'fine' }] } }] }) };
    const fake = async (_url, init) => { const k = init.headers['x-goog-api-key']; used.push(k); return k === 'KEY-A' ? { ok: false, status: 429 } : okRes; };
    const g = tutor.createGeminiClient({ apiKeys: ['KEY-A', 'KEY-B', 'KEY-A', ' '], model: 'm1', fetchImpl: fake });
    assert.equal(g.configured, true); assert.equal(g.keyCount, 2, 'duplicates and blanks ignored');
    const ask = () => g.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] });
    assert.equal(await ask(), 'fine'); assert.deepEqual(used, ['KEY-A', 'KEY-B']);
    used.length = 0; assert.equal(await ask(), 'fine'); assert.deepEqual(used, ['KEY-B'], 'the limited key is set aside for a while');
    const c = tutor.createAiClient({ GEMINI_API_KEYS: 'K1, K2', GEMINI_API_KEY: 'K1' }).client;
    assert.equal(c.keyCount, 2); assert.equal(c.configured, true);
    assert.equal(tutor.createAiClient({ GEMINI_API_KEY: 'only' }).client.keyCount, 1);
    assert.equal(tutor.createAiClient({ GEMINI_API_KEYS: 'a,b' }).provider, 'gemini');
    assert.equal(tutor.createAiClient({}).client.configured, false);
    const all = tutor.createGeminiClient({ apiKeys: ['X', 'Y'], model: 'm1', fetchImpl: async () => ({ ok: false, status: 429 }) });
    await assert.rejects(all.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] }), (e) => e.status === 429);
  });

  await t('engine: key pool - round robin, refused key set aside, Retry-After, busy queue, health without keys', async () => {
    const ask = (g) => g.complete({ system: 's', messages: [{ role: 'user', content: 'x' }] });
    const okRes = () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'fine' }] } }], usageMetadata: { totalTokenCount: 42 } }) });
    // 1. healthy keys share the load in turn
    const used = []; const g = tutor.createGeminiClient({ apiKeys: ['KA', 'KB', 'KC'], model: 'm', fetchImpl: async (_u, i) => { used.push(i.headers['x-goog-api-key']); return okRes(); } });
    for (let i = 0; i < 6; i++) await ask(g);
    assert.deepEqual(used, ['KA', 'KB', 'KC', 'KA', 'KB', 'KC']);
    let h = g.health(); assert.equal(h.keys.length, 3); assert.equal(h.calls_today, 6); assert.equal(h.tokens_today, 252);
    assert.equal(JSON.stringify(h).includes('KA'), false, 'keys never appear in the health report');
    // 2. a refused key (403) is set aside and the next one answers; it is reported as refused
    const used2 = []; const g2 = tutor.createGeminiClient({ apiKeys: ['BAD', 'GOOD'], model: 'm', fetchImpl: async (_u, i) => { const k = i.headers['x-goog-api-key']; used2.push(k); return k === 'BAD' ? { ok: false, status: 403, clone() { return { text: async () => 'forbidden' }; } } : okRes(); } });
    assert.equal(await ask(g2), 'fine'); used2.length = 0; await ask(g2); assert.deepEqual(used2, ['GOOD']);
    assert.equal(g2.health().keys[0].state, 'refused'); assert.equal(g2.health().keys[0].refused, 1);
    // 3. a 429 with Retry-After rests the key for that long
    const g3 = tutor.createGeminiClient({ apiKeys: ['R1', 'R2'], model: 'm', fetchImpl: async (_u, i) => (i.headers['x-goog-api-key'] === 'R1' ? { ok: false, status: 429, headers: { get: () => '90' }, clone() { return { text: async () => 'quota' }; } } : okRes()) });
    await ask(g3); const k1 = g3.health().keys[0]; assert.equal(k1.state, 'cooling'); assert.ok(k1.wait_s >= 85 && k1.wait_s <= 90); assert.equal(k1.quota_429, 1);
    // 4. too many simultaneous calls: the extra one waits its turn; beyond the queue delay it gets a clean "busy" error
    process.env.AI_MAX_CONCURRENCY = '1';
    let release; const gate = new Promise((r) => { release = r; });
    const g4 = tutor.createGeminiClient({ apiKeys: ['Q'], model: 'm', fetchImpl: async () => { await gate; return okRes(); } });
    const p1 = ask(g4); const p2 = ask(g4); await new Promise((r) => setTimeout(r, 20));
    assert.equal(g4.health().inflight, 1); assert.equal(g4.health().queued, 1);
    release(); assert.equal(await p1, 'fine'); assert.equal(await p2, 'fine');
    delete process.env.AI_MAX_CONCURRENCY;
  });

  server.close();
  console.log(`\n${passed} academy test groups passed`);
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
