'use strict';
// Pure helpers: time zones, slot generation, cancellation policy.

const HOUR = 3600_000;
const LEAD_MS = 2 * HOUR;          // a slot must start at least 2 h from now
const HORIZON_DAYS = 21;           // how far ahead learners can book
const FULL_REFUND_MS = 24 * HOUR;  // learner cancels >= 24 h before start: 100% refund
const CONFIRM_WINDOW_MS = 24 * HOUR; // teacher must confirm within 24 h of payment
const AUTO_COMPLETE_MS = 48 * HOUR;  // lesson auto-completes 48 h after end if nobody objects
const DISPUTE_WINDOW_MS = 72 * HOUR; // disputes can be opened until 72 h after end
const HOLD_MS = 15 * 60_000;       // unpaid slot hold
const PAID_HOLD_MS = 60 * 60_000;  // hold while a Pi payment is in flight

function tzOffsetMs(utcMs, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}
/** Local wall-clock (y, m 1-12, d, minutes since midnight) in `tz` -> UTC ms. */
function zonedToUtc(y, m, d, minutes, tz) {
  const guess = Date.UTC(y, m - 1, d, 0, minutes);
  let t = guess - tzOffsetMs(guess, tz);
  t = guess - tzOffsetMs(t, tz);
  return t;
}
/** Local calendar parts of a UTC instant in `tz`. */
function localParts(utcMs, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' });
  const p = Object.fromEntries(dtf.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
}

/**
 * Open slots for a lesson. rules: [{weekday,start_min,end_min}], busy: [{starts_at,ends_at}] (Date or ms).
 * Returns [{starts_at, ends_at}] ISO strings, grid stepping by the lesson duration.
 */
function generateSlots({ rules, busy, durationMin, tz, now = Date.now(), days = HORIZON_DAYS }) {
  const durMs = durationMin * 60_000;
  const busyMs = busy.map((b) => [new Date(b.starts_at).getTime(), new Date(b.ends_at).getTime()]);
  const out = [];
  const base = localParts(now, tz);
  for (let i = 0; i <= days; i += 1) {
    const noon = Date.UTC(base.y, base.m - 1, base.d + i, 12);
    const lp = { y: new Date(noon).getUTCFullYear(), m: new Date(noon).getUTCMonth() + 1, d: new Date(noon).getUTCDate(), weekday: new Date(noon).getUTCDay() };
    for (const r of rules) {
      if (r.weekday !== lp.weekday) continue;
      for (let s = r.start_min; s + durationMin <= r.end_min; s += durationMin) {
        const start = zonedToUtc(lp.y, lp.m, lp.d, s, tz);
        const end = start + durMs;
        if (start < now + LEAD_MS || start > now + days * 24 * HOUR) continue;
        if (busyMs.some(([bs, be]) => start < be && end > bs)) continue;
        out.push({ starts_at: new Date(start).toISOString(), ends_at: new Date(end).toISOString() });
      }
    }
  }
  const seen = new Set();
  return out.filter((s) => (seen.has(s.starts_at) ? false : seen.add(s.starts_at))).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

/** What happens to the money when the learner cancels. Amounts are fractions of the price. */
function learnerCancelPolicy({ status, startsAt, now = Date.now() }) {
  if (status === 'pending') return { refund: 0, payout: 0, paid: false };
  if (status === 'paid') return { refund: 1, payout: 0, paid: true };               // teacher has not confirmed yet
  if (status === 'confirmed') {
    return new Date(startsAt).getTime() - now >= FULL_REFUND_MS
      ? { refund: 1, payout: 0, paid: true }
      : { refund: 0.5, payout: 0.5, paid: true };                                    // late cancellation: 50/50
  }
  return null;
}

const round7 = (n) => Math.round(n * 1e7) / 1e7;

module.exports = {
  HOUR, LEAD_MS, HORIZON_DAYS, FULL_REFUND_MS, CONFIRM_WINDOW_MS, AUTO_COMPLETE_MS, DISPUTE_WINDOW_MS, HOLD_MS, PAID_HOLD_MS,
  zonedToUtc, localParts, generateSlots, learnerCancelPolicy, round7,
};
