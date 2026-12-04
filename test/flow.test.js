'use strict';
// End-to-end API test of Learning Local v2: profiles, geography, availability, booking, payments,
// cancellations, refunds, disputes, time-based transitions.
const assert = require('node:assert/strict');
const { makeEnv } = require('./helpers');

async function main() {
  const env = await makeEnv({ users: { teacher: 'Teacher', learner: 'Learner', learner2: 'Learner2', admin: 'ADONASGO' } });
  const { pg, app, payments, registerPayment, calls, config } = env;
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token } = {}) => {
    const res = await fetch(base + url, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
    let data = null; try { data = await res.json(); } catch { /* not json */ }
    return { status: res.status, data, res };
  };
  const login = async (n) => (await call('POST', '/api/auth', { body: { accessToken: `tok-${n}-0123456789` } })).data;
  const sql = async (text, params) => (await pg.query(text, params)).rows;
  let passed = 0;
  const t = async (name, fn) => { await fn(); passed += 1; console.log('ok -', name); };

  const T = await login('teacher'); const L = await login('learner'); const L2 = await login('learner2'); const A = await login('admin');
  const cityId = async (n) => (await sql('select id from cities where name = $1', [n]))[0].id;
  let lessonId; let payN = 0;

  // Book + pay a slot, returns booking id. Optionally the nth open slot.
  const slotsOf = async (id = lessonId) => (await call('GET', `/api/lessons/${id}/slots`)).data.slots;
  const bookAndPay = async (who, whoUid, slotIdx = 0) => {
    const slots = await slotsOf();
    const b = await call('POST', '/api/bookings', { token: who.token, body: { lessonId, startsAt: slots[slotIdx].starts_at, note: 'hi' } });
    assert.equal(b.status, 201, JSON.stringify(b.data));
    const pid = `pay-${++payN}-abcdef`;
    registerPayment(pid, whoUid, b.data.booking.id, 0.5);
    assert.equal((await call('POST', '/api/payments/approve', { token: who.token, body: { paymentId: pid, bookingId: b.data.booking.id } })).status, 200);
    assert.equal((await call('POST', '/api/payments/complete', { token: who.token, body: { paymentId: pid, txid: `tx${payN}abcdef` } })).status, 200);
    return b.data.booking.id;
  };
  const statusOf = async (id) => (await sql('select status, refund_status, payout_status, refund_pi::float8 as refund_pi, payout_pi::float8 as payout_pi from bookings where id = $1', [id]))[0];
  // Moves a booking in time. Each call uses a distinct 61-minute step so moved bookings never overlap each other.
  let moveN = 0;
  const moveTo = (id, startOffsetHours) => {
    moveN += 1;
    const minutes = Math.round(startOffsetHours * 60) + (startOffsetHours >= 0 ? 1 : -1) * moveN * 61;
    return sql(`update bookings set starts_at = now() + ($2 || ' minutes')::interval, ends_at = now() + ($2 || ' minutes')::interval + interval '60 minutes' where id = $1`, [id, String(minutes)]);
  };

  await t('health, config (with cities and policy), validation key', async () => {
    assert.equal((await call('GET', '/api/health')).data.ok, true);
    const c = (await call('GET', '/api/config')).data;
    assert.ok(c.categories.length > 5 && c.cities.some((x) => x.name === 'Cotonou') && c.policy.commission_pct === 0);
    assert.equal(await (await fetch(base + '/validation-key.txt')).text(), 'KEY123');
  });

  await t('auth: valid accepted, bad/missing rejected, admin flag', async () => {
    assert.ok(T.token && L.token); assert.equal(A.user.admin, true); assert.equal(T.user.admin, false);
    assert.equal((await call('POST', '/api/auth', { body: { accessToken: 'tok-unknown-0123456789' } })).status, 401);
    assert.equal((await call('GET', '/api/me')).status, 401);
    assert.equal((await call('GET', '/api/me', { token: 'garbage' })).status, 401);
  });

  await t('profile: update, validation, photo stored and served, public tutor page', async () => {
    const cot = await cityId('Cotonou');
    assert.equal((await call('PUT', '/api/me/profile', { token: T.token, body: { display_name: 'Prof Kossi', bio: 'x'.repeat(601) } })).status, 400);
    assert.equal((await call('PUT', '/api/me/profile', { token: T.token, body: { city_id: 99999 } })).status, 400);
    assert.equal((await call('PUT', '/api/me/profile', { token: T.token, body: { photo: 'http://evil/x.png' } })).status, 400);
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    const r = await call('PUT', '/api/me/profile', { token: T.token, body: { display_name: 'Prof Kossi', bio: 'English teacher, 5 years of experience.', skills: 'English, Grammar', city_id: cot, photo: png } });
    assert.equal(r.status, 200);
    const img = await fetch(`${base}/api/users/${T.user.id}/photo`);
    assert.equal(img.status, 200); assert.equal(img.headers.get('content-type').split(';')[0], 'image/png');
    assert.equal((await fetch(`${base}/api/users/${L.user.id}/photo`)).status, 404);
    const pub = (await call('GET', `/api/tutors/${T.user.id}`)).data;
    assert.equal(pub.tutor.name, 'Prof Kossi'); assert.equal(pub.tutor.city, 'Cotonou'); assert.equal(pub.tutor.has_photo, true);
    assert.equal(pub.tutor.pi_authenticated, true); assert.equal(pub.tutor.lessons_taught, 0);
    assert.ok(!('pi_uid' in pub.tutor) && !('photo' in pub.tutor));
    assert.equal((await call('GET', '/api/me', { token: T.token })).data.display_name, 'Prof Kossi');
  });

  await t('lesson: validation, city required for in-person, creation', async () => {
    const cot = await cityId('Cotonou');
    const good = { title: 'Conversational English', description: 'Practice speaking English with a patient local teacher.', category: 'Languages', mode: 'both', level: 'beginner', language: 'English', location: 'Cadjehoun district', city_id: cot, price_pi: 0.5, duration_min: 60 };
    assert.equal((await call('POST', '/api/lessons', { body: good })).status, 401);
    assert.equal((await call('POST', '/api/lessons', { token: T.token, body: { ...good, price_pi: -1 } })).status, 400);
    assert.equal((await call('POST', '/api/lessons', { token: T.token, body: { ...good, category: 'Nope' } })).status, 400);
    assert.equal((await call('POST', '/api/lessons', { token: T.token, body: { ...good, city_id: null } })).data.error, 'city_required');
    const r = await call('POST', '/api/lessons', { token: T.token, body: good });
    assert.equal(r.status, 201); lessonId = r.data.id;
    const one = (await call('GET', `/api/lessons/${lessonId}`)).data.lesson;
    assert.equal(one.city, 'Cotonou'); assert.equal(one.tutor, 'Prof Kossi');
    assert.ok(!('meeting_info' in one));
  });

  await t('browse, text search (SQL-special chars) and geographic search', async () => {
    assert.equal((await call('GET', '/api/lessons')).data.lessons.length, 1);
    assert.equal((await call('GET', '/api/lessons?q=english')).data.lessons.length, 1);
    assert.equal((await call('GET', '/api/lessons?q=' + encodeURIComponent("'; drop table users;--"))).data.lessons.length, 0);
    assert.equal((await call('GET', '/api/lessons?q=%25')).data.lessons.length, 0);
    assert.equal((await call('GET', '/api/lessons?q=Grammar')).data.lessons.length, 1, 'search matches tutor skills');
    const pn = await cityId('Porto-Novo'); const par = await cityId('Parakou');
    const near = (await call('GET', `/api/lessons?city=${pn}&radius=50`)).data.lessons;
    assert.equal(near.length, 1); assert.ok(near[0].distance_km >= 20 && near[0].distance_km <= 40, `distance ${near[0].distance_km}`);
    assert.equal((await call('GET', `/api/lessons?city=${par}&radius=50`)).data.lessons.length, 0);
    assert.equal((await call('GET', `/api/lessons?city=${par}&radius=600`)).data.lessons.length, 1);
    assert.equal((await call('GET', '/api/lessons?city=abc')).data.lessons.length, 1, 'bad city id ignored');
  });

  await t('slots: none without availability; weekly rules produce future, aligned slots', async () => {
    assert.equal((await slotsOf()).length, 0);
    assert.equal((await call('PUT', '/api/my/availability', { token: L.token, body: { rules: [{ weekday: 9, start_min: 0, end_min: 60 }] } })).status, 400);
    assert.equal((await call('PUT', '/api/my/availability', { token: T.token, body: { rules: [{ weekday: 1, start_min: 600, end_min: 610 }] } })).status, 400);
    const rules = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ weekday: d, start_min: 480, end_min: 720 }));
    assert.equal((await call('PUT', '/api/my/availability', { token: T.token, body: { rules } })).status, 200);
    assert.equal((await call('GET', '/api/my/availability', { token: T.token })).data.rules.length, 7);
    const r = (await call('GET', `/api/lessons/${lessonId}/slots`)).data;
    assert.equal(r.tz, 'Africa/Porto-Novo');
    assert.ok(r.slots.length > 40);
    const first = new Date(r.slots[0].starts_at).getTime();
    assert.ok(first >= Date.now() + 2 * 3600_000 - 1000, 'respects 2 h lead time');
    for (const s of r.slots) assert.equal(new Date(s.starts_at).getUTCMinutes(), 0);
    assert.equal((await call('GET', '/api/lessons/not-a-uuid/slots')).status, 404);
  });

  let b1;
  await t('booking: invalid slot rejected, valid slot held, double-booking impossible', async () => {
    const slots = await slotsOf();
    assert.equal((await call('POST', '/api/bookings', { body: { lessonId, startsAt: slots[0].starts_at } })).status, 401);
    assert.equal((await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: 'nope' } })).status, 400);
    const odd = new Date(new Date(slots[0].starts_at).getTime() + 17 * 60_000).toISOString();
    assert.equal((await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: odd } })).data.error, 'slot_unavailable');
    assert.equal((await call('POST', '/api/bookings', { token: T.token, body: { lessonId, startsAt: slots[0].starts_at } })).data.error, 'own_lesson');
    const r = await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[0].starts_at, note: 'Hello' } });
    assert.equal(r.status, 201); b1 = r.data.booking;
    assert.equal(b1.status, 'pending'); assert.equal(b1.price_pi, 0.5);
    const clash = await call('POST', '/api/bookings', { token: L2.token, body: { lessonId, startsAt: slots[0].starts_at } });
    assert.equal(clash.status, 409); assert.equal(clash.data.error, 'slot_unavailable');
    assert.ok(!(await slotsOf()).some((s) => s.starts_at === slots[0].starts_at), 'held slot disappears from open slots');
    // Changing slot replaces the unpaid hold instead of stacking holds.
    const r2 = await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[1].starts_at } });
    assert.equal(r2.status, 201); b1 = r2.data.booking;
    assert.equal((await sql("select count(*)::int as n from bookings where learner_id = $1 and status = 'pending'", [L.user.id]))[0].n, 1);
    assert.ok((await slotsOf()).some((s) => s.starts_at === slots[0].starts_at), 'old hold released');
  });

  await t('concurrency: two simultaneous bookings of one slot -> exactly one wins', async () => {
    const slots = await slotsOf();
    const [x, y] = await Promise.all([
      call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[3].starts_at } }),
      call('POST', '/api/bookings', { token: L2.token, body: { lessonId, startsAt: slots[3].starts_at } }),
    ]);
    assert.deepEqual([x.status, y.status].sort(), [201, 409]);
    await sql("update bookings set status = 'cancelled' where status = 'pending' and starts_at = $1", [slots[3].starts_at]);
    await sql("update bookings set status = 'cancelled' where id = $1", [b1.id]);
  });

  let paid1;
  await t('payment: server-side checks, approve/complete, idempotent, status paid', async () => {
    const slots = await slotsOf();
    const b = (await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[0].starts_at } })).data.booking;
    registerPayment('p-wrong-amt', 'uid-learner', b.id, 0.01);
    assert.equal((await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-wrong-amt', bookingId: b.id } })).data.error, 'payment_amount_mismatch');
    registerPayment('p-other-user', 'uid-learner2', b.id, 0.5);
    assert.equal((await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-other-user', bookingId: b.id } })).status, 403);
    assert.equal((await call('POST', '/api/payments/approve', { token: L2.token, body: { paymentId: 'p-other-user', bookingId: b.id } })).status, 404);
    registerPayment('p-ok-1', 'uid-learner', b.id, 0.5);
    assert.equal((await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: 'p-ok-1', txid: 'abcdef12' } })).status, 404, 'complete before approve');
    assert.equal((await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-ok-1', bookingId: b.id } })).status, 200);
    assert.equal((await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: 'p-ok-1', txid: 'abcdef12' } })).data.already, false);
    assert.equal((await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: 'p-ok-1', txid: 'abcdef12' } })).data.already, true);
    assert.equal(calls.filter((c) => c[0] === 'complete' && c[1] === 'p-ok-1').length, 1);
    assert.equal((await statusOf(b.id)).status, 'paid');
    paid1 = b.id;
  });

  await t('confirmation: only the teacher, needs meeting info; private info hidden until confirmed', async () => {
    const view = async (who) => (await call('GET', `/api/bookings/${paid1}`, { token: who.token }));
    assert.equal((await view(L2)).status, 404, 'strangers cannot read a booking');
    assert.equal((await view(L)).data.booking.meeting_info, '');
    assert.equal((await call('POST', `/api/bookings/${paid1}/confirm`, { token: L.token, body: { meetingInfo: 'Place' } })).status, 404);
    assert.equal((await call('POST', `/api/bookings/${paid1}/confirm`, { token: T.token, body: {} })).status, 400);
    assert.equal((await call('POST', `/api/bookings/${paid1}/confirm`, { token: T.token, body: { meetingInfo: 'Cafe Le Jardin, rue 12, 2nd table' } })).status, 200);
    const v = (await view(L)).data;
    assert.equal(v.booking.status, 'confirmed'); assert.equal(v.booking.meeting_info, 'Cafe Le Jardin, rue 12, 2nd table'); assert.equal(v.role, 'learner');
    assert.equal((await view(T)).data.role, 'tutor');
    assert.ok(v.events.map((e) => e.kind).includes('confirmed'));
    const lesson = (await call('GET', `/api/lessons/${lessonId}`)).data;
    assert.ok(!JSON.stringify(lesson).includes('Cafe Le Jardin'), 'meeting place never public');
    assert.ok(!JSON.stringify((await call('GET', `/api/tutors/${T.user.id}`)).data).includes('Cafe Le Jardin'));
  });

  await t('completion: too early refused; then payout queued; admin pays; review unlocks', async () => {
    assert.equal((await call('POST', `/api/bookings/${paid1}/complete`, { token: L.token })).data.error, 'too_early');
    assert.equal((await call('POST', '/api/reviews', { token: L.token, body: { bookingId: paid1, rating: 5 } })).status, 409);
    await moveTo(paid1, -3);
    assert.equal((await call('POST', `/api/bookings/${paid1}/complete`, { token: T.token })).status, 404, 'teacher cannot complete');
    assert.equal((await call('POST', `/api/bookings/${paid1}/complete`, { token: L.token })).status, 200);
    assert.deepEqual(await statusOf(paid1), { status: 'completed', refund_status: 'none', payout_status: 'pending', refund_pi: 0, payout_pi: 0.5 });
    assert.equal((await call('GET', '/api/admin/queue', { token: L.token })).status, 403);
    const q = (await call('GET', '/api/admin/queue', { token: A.token })).data;
    assert.equal(q.payouts.length, 1); assert.equal(q.payouts[0].amount, 0.5); assert.equal(q.payouts[0].tutor, 'Teacher');
    assert.equal((await call('POST', `/api/admin/bookings/${paid1}/payout-paid`, { token: A.token, body: { txid: 'PAYOUTTX1' } })).status, 200);
    assert.equal((await call('POST', `/api/admin/bookings/${paid1}/payout-paid`, { token: A.token })).status, 404, 'cannot pay twice');
    assert.equal((await call('POST', '/api/reviews', { token: L.token, body: { bookingId: paid1, rating: 5, comment: 'Great' } })).status, 201);
    assert.equal((await call('POST', '/api/reviews', { token: L.token, body: { bookingId: paid1, rating: 4 } })).status, 409);
    const tp = (await call('GET', `/api/tutors/${T.user.id}`)).data;
    assert.equal(tp.tutor.lessons_taught, 1); assert.equal(tp.tutor.rating, 5); assert.equal(tp.reviews.length, 1);
    const tl = (await call('GET', '/api/my/sales', { token: T.token })).data.totals;
    assert.equal(tl.paid_out, 0.5); assert.equal(tl.awaiting_payout, 0);
  });

  await t('cancellation policy: paid = full refund; confirmed >24h = full; <24h = 50/50; refunds are paid out manually', async () => {
    // paid (unconfirmed) -> full refund
    const a = await bookAndPay(L, 'uid-learner', 0);
    let r = await call('POST', `/api/bookings/${a}/cancel`, { token: L.token });
    assert.equal(r.data.refund_pi, 0.5); assert.equal(r.data.payout_pi, 0);
    assert.deepEqual(await statusOf(a), { status: 'cancelled', refund_status: 'pending', payout_status: 'none', refund_pi: 0.5, payout_pi: 0 });
    // confirmed >24h -> full refund
    const b = await bookAndPay(L, 'uid-learner', 0);
    await call('POST', `/api/bookings/${b}/confirm`, { token: T.token, body: { meetingInfo: 'Zoom link' } });
    await moveTo(b, 48);
    r = await call('POST', `/api/bookings/${b}/cancel`, { token: L.token });
    assert.equal(r.data.refund_pi, 0.5);
    // confirmed <24h -> half / half
    const c = await bookAndPay(L, 'uid-learner', 0);
    await call('POST', `/api/bookings/${c}/confirm`, { token: T.token, body: { meetingInfo: 'Zoom link' } });
    await moveTo(c, 5);
    r = await call('POST', `/api/bookings/${c}/cancel`, { token: L.token });
    assert.equal(r.data.refund_pi, 0.25); assert.equal(r.data.payout_pi, 0.25);
    assert.deepEqual(await statusOf(c), { status: 'cancelled', refund_status: 'pending', payout_status: 'pending', refund_pi: 0.25, payout_pi: 0.25 });
    assert.equal((await call('POST', `/api/bookings/${c}/cancel`, { token: L.token })).status, 409, 'cannot cancel twice');
    // cancelled slots are bookable again
    assert.ok((await slotsOf()).length > 40);
    // admin settles refunds
    const q = (await call('GET', '/api/admin/queue', { token: A.token })).data;
    assert.equal(q.refunds.length, 3); assert.equal(q.payouts.length, 1);
    for (const id of [a, b, c]) assert.equal((await call('POST', `/api/admin/bookings/${id}/refund-paid`, { token: A.token, body: { txid: 'REFTX' + id.slice(0, 4) } })).status, 200);
    assert.equal((await statusOf(a)).status, 'refunded');
    await call('POST', `/api/admin/bookings/${c}/payout-paid`, { token: A.token });
    const q2 = (await call('GET', '/api/admin/queue', { token: A.token })).data;
    assert.equal(q2.refunds.length + q2.payouts.length, 0);
  });

  await t('teacher decline and teacher cancel always refund the learner in full', async () => {
    const a = await bookAndPay(L, 'uid-learner', 0);
    assert.equal((await call('POST', `/api/bookings/${a}/decline`, { token: L.token })).status, 404);
    assert.equal((await call('POST', `/api/bookings/${a}/decline`, { token: T.token })).data.refund_pi, 0.5);
    const b = await bookAndPay(L2, 'uid-learner2', 0);
    await call('POST', `/api/bookings/${b}/confirm`, { token: T.token, body: { meetingInfo: 'Home visit area' } });
    await moveTo(b, 3);
    const r = await call('POST', `/api/bookings/${b}/decline`, { token: T.token });
    assert.equal(r.data.refund_pi, 0.5); assert.equal((await statusOf(b)).refund_status, 'pending');
    for (const id of [a, b]) await call('POST', `/api/admin/bookings/${id}/refund-paid`, { token: A.token });
  });

  await t('disputes: window, either party, admin resolves for teacher or for learner', async () => {
    const a = await bookAndPay(L, 'uid-learner', 0);
    await call('POST', `/api/bookings/${a}/confirm`, { token: T.token, body: { meetingInfo: 'Zoom' } });
    assert.equal((await call('POST', `/api/bookings/${a}/dispute`, { token: L.token, body: { reason: 'Teacher never came' } })).data.error, 'cannot_dispute', 'before the lesson');
    await moveTo(a, -3);
    assert.equal((await call('POST', `/api/bookings/${a}/dispute`, { token: L.token, body: { reason: 'no' } })).status, 400);
    assert.equal((await call('POST', `/api/bookings/${a}/dispute`, { token: L2.token, body: { reason: 'Not my booking' } })).status, 404);
    assert.equal((await call('POST', `/api/bookings/${a}/dispute`, { token: L.token, body: { reason: 'Teacher never came' } })).status, 201);
    assert.equal((await statusOf(a)).status, 'disputed');
    assert.equal((await call('POST', `/api/bookings/${a}/complete`, { token: L.token })).status, 409);
    assert.equal((await call('POST', `/api/bookings/${a}/cancel`, { token: L.token })).status, 409);
    let q = (await call('GET', '/api/admin/queue', { token: A.token })).data;
    assert.equal(q.disputes.length, 1); assert.equal(q.disputes[0].opened_by, 'Learner');
    const dId = q.disputes[0].dispute_id;
    assert.equal((await call('POST', `/api/admin/disputes/${dId}/resolve`, { token: A.token, body: { outcome: 'maybe' } })).status, 400);
    assert.equal((await call('POST', `/api/admin/disputes/${dId}/resolve`, { token: T.token, body: { outcome: 'refund' } })).status, 403);
    assert.equal((await call('POST', `/api/admin/disputes/${dId}/resolve`, { token: A.token, body: { outcome: 'refund', note: 'No-show confirmed' } })).status, 200);
    assert.deepEqual(await statusOf(a), { status: 'cancelled', refund_status: 'pending', payout_status: 'none', refund_pi: 0.5, payout_pi: 0 });
    assert.equal((await call('POST', `/api/admin/disputes/${dId}/resolve`, { token: A.token, body: { outcome: 'refund' } })).status, 404, 'already resolved');
    assert.equal((await call('GET', `/api/bookings/${a}`, { token: L.token })).data.dispute.outcome, 'refund');
    await call('POST', `/api/admin/bookings/${a}/refund-paid`, { token: A.token });
    // dispute opened by the teacher after the learner completed (payout still pending) and resolved for the teacher
    const b = await bookAndPay(L, 'uid-learner', 0);
    await call('POST', `/api/bookings/${b}/confirm`, { token: T.token, body: { meetingInfo: 'Zoom' } });
    await moveTo(b, -3);
    await call('POST', `/api/bookings/${b}/complete`, { token: L.token });
    assert.equal((await call('POST', `/api/bookings/${b}/dispute`, { token: T.token, body: { reason: 'Learner asked for a refund unfairly' } })).status, 201);
    assert.equal((await statusOf(b)).payout_status, 'none', 'payout frozen during dispute');
    q = (await call('GET', '/api/admin/queue', { token: A.token })).data;
    await call('POST', `/api/admin/disputes/${q.disputes[0].dispute_id}/resolve`, { token: A.token, body: { outcome: 'pay_tutor' } });
    assert.deepEqual(await statusOf(b), { status: 'completed', refund_status: 'none', payout_status: 'pending', refund_pi: 0, payout_pi: 0.5 });
    await call('POST', `/api/admin/bookings/${b}/payout-paid`, { token: A.token });
  });

  await t('time-based transitions: hold expiry, teacher no-response, auto-complete, slot_lost', async () => {
    // hold expiry
    const slots = await slotsOf();
    const h = (await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[0].starts_at } })).data.booking;
    await sql("update bookings set hold_expires_at = now() - interval '1 minute' where id = $1", [h.id]);
    assert.ok((await slotsOf()).some((s) => s.starts_at === slots[0].starts_at), 'expired hold frees the slot');
    assert.equal((await statusOf(h.id)).status, 'cancelled');
    // teacher does not confirm for 24 h -> automatic full refund
    const a = await bookAndPay(L, 'uid-learner', 0);
    await sql("update bookings set paid_at = now() - interval '25 hours' where id = $1", [a]);
    assert.equal(await app.sweep(), 1);
    assert.deepEqual(await statusOf(a), { status: 'cancelled', refund_status: 'pending', payout_status: 'none', refund_pi: 0.5, payout_pi: 0 });
    await call('POST', `/api/admin/bookings/${a}/refund-paid`, { token: A.token });
    // confirmed lesson with no objection 48 h after the end -> completed and payout queued
    const b = await bookAndPay(L, 'uid-learner', 0);
    await call('POST', `/api/bookings/${b}/confirm`, { token: T.token, body: { meetingInfo: 'Zoom' } });
    await moveTo(b, -60);
    await app.sweep();
    assert.deepEqual(await statusOf(b), { status: 'completed', refund_status: 'none', payout_status: 'pending', refund_pi: 0, payout_pi: 0.5 });
    await call('POST', `/api/admin/bookings/${b}/payout-paid`, { token: A.token });
    // payment completes after the hold expired AND someone else took the slot -> refund, never a double booking
    const s2 = await slotsOf();
    const mine = (await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: s2[0].starts_at } })).data.booking;
    registerPayment('p-late', 'uid-learner', mine.id, 0.5);
    await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-late', bookingId: mine.id } });
    await sql("update bookings set hold_expires_at = now() - interval '1 minute' where id = $1", [mine.id]);
    await app.sweep();
    const other = (await call('POST', '/api/bookings', { token: L2.token, body: { lessonId, startsAt: s2[0].starts_at } }));
    assert.equal(other.status, 201, 'slot reusable after expiry');
    const late = await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: 'p-late', txid: 'latetx123' } });
    assert.equal(late.data.slot_lost, true);
    assert.deepEqual(await statusOf(mine.id), { status: 'cancelled', refund_status: 'pending', payout_status: 'none', refund_pi: 0.5, payout_pi: 0 });
    await sql("update bookings set status = 'cancelled' where id = $1", [other.data.booking.id]);
    await call('POST', `/api/admin/bookings/${mine.id}/refund-paid`, { token: A.token });
  });

  await t('incomplete payment recovery and abandon', async () => {
    const slots = await slotsOf();
    const b = (await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots[0].starts_at } })).data.booking;
    registerPayment('p-inc-1', 'uid-learner', b.id, 0.5);
    await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-inc-1', bookingId: b.id } });
    payments['p-inc-1'].transaction = { txid: 'incompletetx1abc' };
    assert.equal((await call('POST', '/api/payments/incomplete', { token: L2.token, body: { payment: { identifier: 'p-inc-1' } } })).status, 403);
    assert.equal((await call('POST', '/api/payments/incomplete', { token: L.token, body: { payment: { identifier: 'p-inc-1' } } })).data.resolved, 'completed');
    assert.equal((await statusOf(b.id)).status, 'paid');
    // never-approved payment is cancelled and frees the slot
    const slots2 = await slotsOf();
    const c = (await call('POST', '/api/bookings', { token: L.token, body: { lessonId, startsAt: slots2[0].starts_at } })).data.booking;
    registerPayment('p-inc-2', 'uid-learner', c.id, 0.5);
    await call('POST', '/api/payments/approve', { token: L.token, body: { paymentId: 'p-inc-2', bookingId: c.id } });
    payments['p-inc-2'].status.developer_approved = false;
    assert.equal((await call('POST', '/api/payments/incomplete', { token: L.token, body: { payment: { identifier: 'p-inc-2' } } })).data.resolved, 'cancelled');
    assert.ok(calls.some((x) => x[0] === 'cancel' && x[1] === 'p-inc-2'));
    // abandon releases the hold at once, but never touches a paid booking
    const d = (await call('POST', '/api/bookings', { token: L2.token, body: { lessonId, startsAt: slots2[1].starts_at } })).data.booking;
    await call('POST', '/api/payments/abandon', { token: L2.token, body: { bookingId: d.id } });
    assert.equal((await statusOf(d.id)).status, 'cancelled');
    await call('POST', '/api/payments/abandon', { token: L.token, body: { bookingId: b.id } });
    assert.equal((await statusOf(b.id)).status, 'paid');
    await call('POST', `/api/bookings/${b.id}/decline`, { token: T.token });
    await call('POST', `/api/admin/bookings/${b.id}/refund-paid`, { token: A.token });
  });

  await t('favorites, learning history and totals', async () => {
    assert.equal((await call('POST', `/api/favorites/${T.user.id}`, { token: L.token })).data.favorite, true);
    assert.equal((await call('GET', `/api/tutors/${T.user.id}`, { token: L.token })).data.favorite, true);
    assert.equal((await call('GET', '/api/my/favorites', { token: L.token })).data.tutors[0].name, 'Prof Kossi');
    assert.equal((await call('POST', `/api/favorites/${T.user.id}`, { token: L.token })).data.favorite, false);
    assert.equal((await call('POST', `/api/favorites/${L.user.id}`, { token: L.token })).status, 404, 'cannot favorite yourself');
    const h = (await call('GET', '/api/my/history', { token: L.token })).data;
    assert.ok(h.history.length >= 3);
    assert.equal(h.totals.reviews, 1); assert.ok(h.totals.lessons_done >= 3);
    assert.ok(h.totals.spent_pi > 0); assert.ok(h.totals.refunded_pi > 0);
    assert.ok(h.history.every((x) => x.status !== 'pending'));
    assert.equal((await call('GET', '/api/my/history')).status, 401);
  });

  await t('requests board still works', async () => {
    const r = await call('POST', '/api/requests', { token: L.token, body: { title: 'Need a Python tutor', description: 'Beginner, evenings', category: 'Technology & Coding', budget_pi: 1 } });
    assert.equal(r.status, 201);
    assert.equal((await call('GET', '/api/requests')).data.requests.length, 1);
    assert.equal((await call('POST', `/api/requests/${r.data.id}/close`, { token: L2.token })).status, 404);
    assert.equal((await call('POST', `/api/requests/${r.data.id}/close`, { token: L.token })).status, 200);
  });

  await t('account deletion: blocked while money is in flight, then anonymises', async () => {
    const a = await bookAndPay(L2, 'uid-learner2', 0);
    assert.equal((await call('DELETE', '/api/me', { token: L2.token })).data.error, 'has_active_bookings');
    await call('POST', `/api/bookings/${a}/decline`, { token: T.token });
    assert.equal((await call('DELETE', '/api/me', { token: L2.token })).data.error, 'has_active_bookings', 'refund pending');
    await call('POST', `/api/admin/bookings/${a}/refund-paid`, { token: A.token });
    assert.equal((await call('DELETE', '/api/me', { token: L2.token })).status, 200);
    assert.equal((await call('GET', '/api/me', { token: L2.token })).status, 401);
    assert.equal((await call('GET', `/api/tutors/${L2.user.id}`)).status, 404);
  });

  await t('misc: bad ids, bad json, unknown api route, SPA fallback', async () => {
    assert.equal((await call('GET', '/api/lessons/xyz')).status, 404);
    assert.equal((await call('GET', '/api/tutors/xyz')).status, 404);
    assert.equal((await call('GET', '/api/nope')).status, 404);
    const bad = await fetch(base + '/api/bookings', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${L.token}` }, body: '{oops' });
    assert.equal(bad.status, 400);
  });

  // ---------- TESTNET fixes ----------
  // Book a free slot and approve its payment, without completing it.
  const bookAndApprove = async (who, whoUid, slotIdx = 0) => {
    const slots = await slotsOf();
    const b = await call('POST', '/api/bookings', { token: who.token, body: { lessonId, startsAt: slots[slotIdx].starts_at, note: 'hi' } });
    assert.equal(b.status, 201, JSON.stringify(b.data));
    const pid = `pay-${++payN}-abcdef`;
    registerPayment(pid, whoUid, b.data.booking.id, 0.5);
    assert.equal((await call('POST', '/api/payments/approve', { token: who.token, body: { paymentId: pid, bookingId: b.data.booking.id } })).status, 200);
    return { id: b.data.booking.id, pid };
  };

  await t('fix 1: payment completed but booking not updated -> "already" if paid, else logged error (no secret)', async () => {
    // a) Another request marked the booking paid while Pi was completing: answer "already", not a silent ok.
    const a = await bookAndApprove(L, 'uid-learner', 0);
    const realComplete = env.pi.complete;
    env.pi.complete = async (id, txid) => {
      await realComplete(id, txid);
      await sql("update bookings set status = 'paid', txid = $2, paid_at = now(), hold_expires_at = null where id = $1", [a.id, txid]);
    };
    try {
      const r = await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: a.pid, txid: 'txraceabcdef' } });
      assert.equal(r.status, 200); assert.equal(r.data.already, true);
    } finally { env.pi.complete = realComplete; }
    assert.equal((await statusOf(a.id)).status, 'paid');

    // b) The booking is in a state that cannot become paid: the incident is logged and a clear error is returned.
    const b = await bookAndApprove(L, 'uid-learner', 0);
    await sql("update bookings set refund_status = 'pending' where id = $1", [b.id]);
    const logged = [];
    const realError = console.error;
    console.error = (...args) => { logged.push(args.join(' ')); };
    let r;
    try {
      r = await call('POST', '/api/payments/complete', { token: L.token, body: { paymentId: b.pid, txid: 'txbrokenabcdef' } });
    } finally { console.error = realError; }
    assert.equal(r.status, 409); assert.equal(r.data.error, 'payment_booking_not_updated'); assert.notEqual(r.data.ok, true);
    const log = logged.join('\n');
    assert.ok(log.includes('payment_completed_but_booking_not_updated') && log.includes(b.id), log);
    for (const secret of [config.jwtSecret, L.token, 'tok-learner-0123456789']) assert.ok(!log.includes(secret), 'no secret in logs');
    assert.equal((await statusOf(b.id)).status, 'pending');
    // Clean up so later tests start from a normal state.
    await sql("update bookings set status = 'cancelled', refund_status = 'none', cancel_reason = 'test' where id = any($1)", [[a.id, b.id]]);
  });

  await t('fix 2: ALLOW_EARLY_COMPLETE off by default (too_early); when on, early confirmation works', async () => {
    assert.equal(config.allowEarlyComplete, false);
    const id = await bookAndPay(L, 'uid-learner', 0);
    assert.equal((await call('POST', `/api/bookings/${id}/confirm`, { token: T.token, body: { meetingInfo: 'Online, link sent in app' } })).status, 200);
    assert.equal((await call('POST', `/api/bookings/${id}/complete`, { token: L.token })).data.error, 'too_early');
    config.allowEarlyComplete = true;
    try {
      assert.equal((await call('POST', `/api/bookings/${id}/complete`, { token: T.token })).status, 404, 'still only the learner');
      assert.equal((await call('POST', `/api/bookings/${id}/complete`, { token: L.token })).status, 200);
    } finally { config.allowEarlyComplete = false; }
    assert.equal((await statusOf(id)).status, 'completed');
    assert.equal((await statusOf(id)).payout_status, 'pending');
  });

  await t('fix 3: validation-key.txt is 404 when empty, trimmed otherwise; config exposes the network', async () => {
    const key = async () => { const r = await fetch(base + '/validation-key.txt'); return { status: r.status, text: await r.text() }; };
    const saved = config.validationKey;
    try {
      config.validationKey = '';
      assert.equal((await key()).status, 404);
      config.validationKey = '  \n\t ';
      assert.equal((await key()).status, 404);
      config.validationKey = '  abc123DEF\r\n';
      assert.deepEqual(await key(), { status: 200, text: 'abc123DEF' });
      config.validationKey = 'abc 123\nDEF ';
      assert.equal((await key()).text, 'abc123DEF');
    } finally { config.validationKey = saved; }
    assert.equal((await call('GET', '/api/config')).data.network, 'testnet');
  });

  console.log(`\n${passed} test groups passed`);
  server.close();
  process.exit(0);
}
main().catch((e) => { console.error('FAILED:', e); process.exit(1); });
