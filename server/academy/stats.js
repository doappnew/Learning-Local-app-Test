'use strict';
// Owner statistics and accounting for a period (read-only: counts and totals, no conversation content, no keys).
// "Connected" means the person's LAST sign-in falls in the period (the database keeps only the latest sign-in per person).
const path = require('path');
const PDFDocument = require('pdfkit');

const FONT = (n) => path.join(__dirname, '..', 'fonts', n);
const DAY = 86400_000;
const MAX_DAYS = 366;
const PLAN_FR = { intensive: 'Intensive', steady: 'Régulière', relaxed: 'Détendue' };

// Dates come as YYYY-MM-DD (UTC). "to" is inclusive. Default: the last 30 days.
function parsePeriod(fromS, toS, now = Date.now()) {
  const re = /^\d{4}-\d{2}-\d{2}$/;
  const day = (s) => { const t = Date.parse(s + 'T00:00:00Z'); return Number.isFinite(t) ? t : null; };
  const today = Math.floor(now / DAY) * DAY;
  let to = toS ? (re.test(toS) ? day(toS) : null) : today;
  let from = fromS ? (re.test(fromS) ? day(fromS) : null) : (to == null ? null : to - 29 * DAY);
  if (from == null || to == null) return null;
  if (to < from || (to - from) / DAY + 1 > MAX_DAYS) return null;
  return { from, to, end: to + DAY, days: (to - from) / DAY + 1 };
}
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const inP = (v, p) => { if (!v) return false; const t = new Date(v).getTime(); return t >= p.from && t < p.end; };

async function collect(q, p, nowMs = Date.now()) {
  const users = (await q('select created_at, last_login from users')).rows;
  const subs = (await q('select plan_id, price_pi, status, created_at, paid_at, ends_at from ai_subscriptions')).rows;
  const enr = (await q('select course_id, lang, created_at from ai_enrollments')).rows;
  const msgs = (await q("select count(*)::int as n from ai_messages where role = 'assistant' and created_at >= $1 and created_at < $2", [new Date(p.from), new Date(p.end)])).rows[0].n;

  const paidIn = subs.filter((s) => s.status === 'paid' && inP(s.paid_at, p));
  const byPlan = {};
  for (const s of paidIn) { const k = s.plan_id; byPlan[k] = byPlan[k] || { plan: k, count: 0, pi: 0 }; byPlan[k].count += 1; byPlan[k].pi += Number(s.price_pi); }
  const enrIn = enr.filter((e) => inP(e.created_at, p));
  const byCourse = {}; for (const e of enrIn) byCourse[e.course_id] = (byCourse[e.course_id] || 0) + 1;
  const byLang = { fr: 0, en: 0 }; for (const e of enrIn) if (byLang[e.lang] != null) byLang[e.lang] += 1;

  const daily = [];
  for (let t = p.from; t <= p.to; t += DAY) {
    const d = { from: t, end: t + DAY };
    daily.push({
      day: iso(t),
      new_users: users.filter((u) => inP(u.created_at, d)).length,
      connected: users.filter((u) => inP(u.last_login, d)).length,
      purchases: subs.filter((s) => s.status === 'paid' && inP(s.paid_at, d)).length,
      pi: subs.filter((s) => s.status === 'paid' && inP(s.paid_at, d)).reduce((a, s) => a + Number(s.price_pi), 0),
    });
  }
  return {
    period: { from: iso(p.from), to: iso(p.to), days: p.days },
    users: { total: users.length, new: users.filter((u) => inP(u.created_at, p)).length, connected: users.filter((u) => inP(u.last_login, p)).length },
    purchases: { count: paidIn.length, pi: Number(paidIn.reduce((a, s) => a + Number(s.price_pi), 0).toFixed(7)), by_plan: Object.values(byPlan).map((x) => ({ ...x, pi: Number(x.pi.toFixed(7)) })) },
    subscriptions_now: {
      active: subs.filter((s) => s.status === 'paid' && s.ends_at && new Date(s.ends_at).getTime() > nowMs).length,
      expired: subs.filter((s) => s.status === 'paid' && s.ends_at && new Date(s.ends_at).getTime() <= nowMs).length,
      pending: subs.filter((s) => s.status === 'pending').length,
      paid_all_time: subs.filter((s) => s.status === 'paid').length,
      pi_all_time: Number(subs.filter((s) => s.status === 'paid').reduce((a, s) => a + Number(s.price_pi), 0).toFixed(7)),
    },
    enrollments: { count: enrIn.length, by_lang: byLang, top_courses: Object.entries(byCourse).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([course, n]) => ({ course, n })) },
    tutor_answers: msgs,
    daily,
    generated_at: new Date(nowMs).toISOString(),
  };
}

function buildStatsPdf(s) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 56, bottom: 56, left: 54, right: 54 }, info: { Title: 'Learning Local - Statistiques', Author: 'Learning Local' } });
    const chunks = []; doc.on('data', (c) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks))); doc.on('error', reject);
    doc.registerFont('r', FONT('DejaVuSans.ttf')); doc.registerFont('b', FONT('DejaVuSans-Bold.ttf'));
    const BLUE = '#0b6fd6'; const INK = '#12231f'; const W = doc.page.width - 108;
    const pi = (n) => `${Number(n).toLocaleString('fr-FR', { maximumFractionDigits: 4 })} Pi`;
    const fdate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('fr-FR', { timeZone: 'UTC' });
    doc.rect(0, 0, doc.page.width, 92).fill(BLUE);
    doc.fillColor('#fff').font('b').fontSize(11).text('Learning Local', 54, 24);
    doc.font('b').fontSize(18).text('Statistiques et comptabilité', 54, 42, { width: W });
    doc.font('r').fontSize(10).text(`Période : du ${fdate(s.period.from)} au ${fdate(s.period.to)} (${s.period.days} jour${s.period.days > 1 ? 's' : ''}, heure UTC)`, 54, 68, { width: W });
    doc.fillColor(INK); doc.y = 112;
    const h = (t) => { if (doc.y > 700) doc.addPage(); doc.moveDown(.8).font('b').fontSize(13).fillColor(BLUE).text(t, 54, doc.y, { width: W }).fillColor(INK).moveDown(.3); };
    const row = (a, b) => { if (doc.y > 760) doc.addPage(); const y = doc.y; doc.font('r').fontSize(10.5).text(a, 54, y, { width: W - 150 }); doc.font('b').text(String(b), 54 + W - 150, y, { width: 150, align: 'right' }); doc.y = y + 17; };

    h('Utilisateurs');
    row('Total des comptes (depuis le début)', s.users.total);
    row('Nouveaux comptes sur la période', s.users.new);
    row('Personnes dont la dernière connexion est dans la période', s.users.connected);
    h('Achats (paiements uniques en Pi) sur la période');
    row('Nombre d\'achats', s.purchases.count);
    row('Total reçu', pi(s.purchases.pi));
    for (const p of s.purchases.by_plan) row(`   Formule ${PLAN_FR[p.plan] || p.plan}`, `${p.count} · ${pi(p.pi)}`);
    h('Abonnements (état actuel)');
    row('En cours', s.subscriptions_now.active);
    row('Terminés', s.subscriptions_now.expired);
    row('En attente de paiement', s.subscriptions_now.pending);
    row('Payés depuis le début', `${s.subscriptions_now.paid_all_time} · ${pi(s.subscriptions_now.pi_all_time)}`);
    h('Activité sur la période');
    row('Inscriptions à un cours', s.enrollments.count);
    row('   en français / en anglais', `${s.enrollments.by_lang.fr} / ${s.enrollments.by_lang.en}`);
    row('Réponses des enseignants virtuels', s.tutor_answers);
    if (s.enrollments.top_courses.length) { h('Cours les plus suivis'); s.enrollments.top_courses.forEach((c) => row(c.course, c.n)); }
    h('Détail par jour');
    const cols = [54, 150, 235, 320, 400]; const head = ['Jour', 'Nouveaux', 'Connectés', 'Achats', 'Pi reçus'];
    const line = (vals, bold) => { if (doc.y > 770) { doc.addPage(); } const y = doc.y; doc.font(bold ? 'b' : 'r').fontSize(9.5); vals.forEach((v, i) => doc.text(String(v), cols[i], y, { width: 80 })); doc.y = y + 14; };
    line(head, true); s.daily.forEach((d) => line([fdate(d.day), d.new_users, d.connected, d.purchases, d.pi ? pi(d.pi) : '—']));
    doc.moveDown(1.2).font('r').fontSize(8.5).fillColor('#51606f')
      .text(`Généré le ${new Date(s.generated_at).toLocaleString('fr-FR', { timeZone: 'UTC' })} UTC. « Connectés » compte les personnes dont la dernière connexion tombe dans le jour ou la période : la base ne garde que la dernière connexion de chacun. Aucun contenu de conversation n'est inclus.`, 54, doc.y, { width: W });
    doc.end();
  });
}
module.exports = { collect, buildStatsPdf, parsePeriod };
