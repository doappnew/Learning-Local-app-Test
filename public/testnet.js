'use strict';
// Testnet test module (client). Does NOTHING unless /api/health says network = "testnet": on Mainnet no card, no page, no route is used.
(() => {
  let C = null; let info = null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = () => (C && C.state.lang === 'fr' ? 'fr' : 'en');
  const STEPS = ['signin', 'enrolled', 'paid', 'tutor', 'quiz', 'periods', 'feedback'];
  const TXT = {
    en: {
      title: 'Testnet test', sub: 'Follow these 7 steps. Each one ticks itself when the app sees it really happened.', guide: 'Guide', send: 'Send feedback', done: 'steps done',
      s_signin: 'Sign in with Pi', s_enrolled: 'Enrol in a course', s_paid: 'Pay a subscription', s_tutor: 'Write to the tutor', s_quiz: 'Take a quiz', s_periods: 'Choose your daily periods', s_feedback: 'Send feedback',
      h_signin: 'Done as soon as you are signed in.', h_enrolled: 'Open Courses, pick one and press Start.', h_paid: 'Choose a plan and pay. Test-Pi has no value.', h_tutor: 'Open your course and send the teacher a message.',
      h_quiz: 'Open the Quiz tab, answer and submit.', h_periods: 'In My courses, pick morning, afternoon or evening and save.', h_feedback: 'Use the button below to tell us what you saw.',
      rc_btn: 'Receive my test payment (Testnet)', rc_note: 'The app sends you a small amount of Test-Pi, which has no value. Only a few places.', rc_got: 'Test payment received. Thank you!', rc_pending: 'Your test payment is on its way.', rc_full: 'All test places are taken.', rc_closed: 'Tests are closed.', rc_invite: 'A place is open: you can receive a test payment from the app.', rc_sending: 'Sending...',
      rc_e_user_not_found: 'Sign in again in Pi Browser, then try again.', rc_e_missing_scope: 'Permission missing (payments / wallet address): tap the button again and accept the Pi request.', rc_e_pay_auth_failed: 'The Pi permission request failed or was refused. Nothing was sent. Tap the button again.', rc_e_pay_auth_mismatch: 'The Pi account does not match this session. Sign out and sign in again.', rc_e_pi_unavailable: 'Pi did not answer. Try again in a moment.', rc_e_wallet_empty: 'The app test wallet is empty or not activated.', rc_e_already: 'You already received your test payment.', rc_e_full: 'All test places are taken.', rc_e_closed: 'Tests are closed.', rc_e_network_mismatch: 'Payment cancelled: it was not on Pi Testnet.', rc_e_other: 'Could not send now. Try again later.',
      fb_title: 'Your feedback', cat: 'About', c_login: 'Sign-in', c_payment: 'Payment', c_tutor: 'Tutor', c_display: 'Display', c_other: 'Other', ph: 'What happened? (500 characters max, no links)', cancel: 'Cancel', thanks: 'Thank you, feedback sent.', fail: 'Could not send. Try again.',
    },
    fr: {
      title: 'Test Testnet', sub: 'Suivez ces 7 étapes. Chacune se coche toute seule quand l\'application voit qu\'elle a vraiment eu lieu.', guide: 'Guide', send: 'Envoyer un retour', done: 'étapes faites',
      s_signin: 'Se connecter avec Pi', s_enrolled: 'S\'inscrire à un cours', s_paid: 'Payer un abonnement', s_tutor: 'Écrire au professeur', s_quiz: 'Faire un quiz', s_periods: 'Choisir vos périodes de la journée', s_feedback: 'Envoyer un retour',
      h_signin: 'Fait dès que vous êtes connecté.', h_enrolled: 'Ouvrez Cours, choisissez-en un et appuyez sur Commencer.', h_paid: 'Choisissez une formule et payez. Le Test-Pi n\'a aucune valeur.', h_tutor: 'Ouvrez votre cours et envoyez un message au professeur.',
      h_quiz: 'Ouvrez l\'onglet Quiz, répondez et validez.', h_periods: 'Dans Mes cours, choisissez matin, après-midi ou soir et enregistrez.', h_feedback: 'Utilisez le bouton ci-dessous pour nous dire ce que vous avez vu.',
      rc_btn: 'Recevoir mon envoi de test (Testnet)', rc_note: 'L\'application vous envoie un petit montant de Test-Pi, sans aucune valeur. Places limitées.', rc_got: 'Envoi de test reçu. Merci !', rc_pending: 'Votre envoi de test est en cours.', rc_full: 'Toutes les places de test sont prises.', rc_closed: 'Les tests sont clôturés.', rc_invite: 'Une place est libre : vous pouvez recevoir un envoi de test de l\'application.', rc_sending: 'Envoi en cours...',
      rc_e_user_not_found: 'Connectez-vous à nouveau dans Pi Browser puis réessayez.', rc_e_missing_scope: 'Autorisation manquante (paiements / adresse du portefeuille) : touchez le bouton de nouveau et acceptez la demande de Pi.', rc_e_pay_auth_failed: 'La demande d\'autorisation Pi a échoué ou a été refusée. Rien n\'a été envoyé. Touchez le bouton de nouveau.', rc_e_pay_auth_mismatch: 'Le compte Pi ne correspond pas à cette session. Déconnectez-vous puis reconnectez-vous.', rc_e_pi_unavailable: 'Pi ne répond pas. Réessayez dans un instant.', rc_e_wallet_empty: 'Le portefeuille de test de l\'application est vide ou non activé.', rc_e_already: 'Vous avez déjà reçu votre envoi de test.', rc_e_full: 'Toutes les places de test sont prises.', rc_e_closed: 'Les tests sont clôturés.', rc_e_network_mismatch: 'Paiement annulé : il n\'était pas sur Pi Testnet.', rc_e_other: 'Envoi impossible pour le moment. Réessayez plus tard.',
      fb_title: 'Votre retour', cat: 'Sujet', c_login: 'Connexion', c_payment: 'Paiement', c_tutor: 'Professeur', c_display: 'Affichage', c_other: 'Autre', ph: 'Que s\'est-il passé ? (500 caractères max, pas de liens)', cancel: 'Annuler', thanks: 'Merci, retour envoyé.', fail: 'Envoi impossible. Réessayez.',
    },
  };
  const GUIDE = {
    fr: ['Ouvrez l\'application dans le Pi Browser, sur votre téléphone (pas dans Chrome : la connexion Pi n\'y existe pas).',
      '1. Connexion : onglet Moi, bouton « Se connecter ». Attendu : votre nom Pi s\'affiche.',
      '2. Inscription : onglet Cours, choisissez un cours, appuyez sur Commencer. Attendu : le cours s\'ouvre.',
      '3. Paiement : choisissez une formule, validez dans le portefeuille Pi. Attendu : « Abonnement actif ». Ce sont des Test-Pi, sans aucune valeur.',
      '4. Professeur : écrivez un message. Attendu : une réponse en quelques secondes (la première peut prendre jusqu\'à 50 secondes si le serveur dormait).',
      '5. Quiz : onglet Quiz, répondez, validez. Attendu : un score.',
      '6. Périodes : dans Mes cours, choisissez matin, après-midi ou soir. Attendu : « Enregistré ».',
      '7. Retour : bouton « Envoyer un retour » dans la carte Test Testnet.',
      'À signaler : l\'étape, ce que vous avez vu, le message d\'erreur exact, l\'heure approximative. Ne partagez jamais de phrase secrète ni de clé.'],
    en: ['Open the app in Pi Browser on your phone (not Chrome: Pi sign-in does not exist there).',
      '1. Sign in: Me tab, "Sign in". Expected: your Pi name shows.',
      '2. Enrol: Courses tab, pick a course, press Start. Expected: the course opens.',
      '3. Pay: choose a plan, confirm in the Pi wallet. Expected: "Subscription active". This is Test-Pi, with no value.',
      '4. Tutor: write a message. Expected: a reply within seconds (the first one can take up to 50 seconds if the server was asleep).',
      '5. Quiz: Quiz tab, answer, submit. Expected: a score.',
      '6. Periods: in My courses, pick morning, afternoon or evening. Expected: "Saved".',
      '7. Feedback: the "Send feedback" button in the Testnet test card.',
      'Please report: the step, what you saw, the exact error message, roughly when. Never share a passphrase or a key.'],
  };
  const tx = (k) => TXT[L()][k];

  async function ready() {
    if (info) return info;
    try { const r = await fetch('/api/health'); info = r.ok ? await r.json() : { network: 'mainnet' }; } catch { info = { network: 'mainnet' }; }
    return info;
  }
  const isTestnet = async () => (await ready()).network === 'testnet';

  function guideHtml() { return `<h2>${esc(tx('guide'))}</h2>${GUIDE[L()].map((p) => `<p>${esc(p)}</p>`).join('')}<div class="actions"><button class="btn small alt" data-action="close-modal">OK</button></div>`; }

  // "Moi" tab card: any signed-in user, steps computed by the server from real records.
  async function mountMe(el) {
    if (!el || !C.state.user || !(await isTestnet())) return;
    try {
      const d = await C.api('/test/me');
      const rc = await C.api('/test/receive').catch(() => ({ enabled: false }));
      el.innerHTML = `<div class="card"><h2>${esc(tx('title'))}</h2><p class="muted">${esc(tx('sub'))}</p>
        <p><strong>${d.done}/${d.total}</strong> ${esc(tx('done'))}</p>
        <ul class="tn-steps" style="list-style:none;padding:0;margin:.4rem 0">${STEPS.map((k) => `<li style="margin:.35rem 0">${d.steps[k] ? '✅' : '⬜'} <strong>${esc(tx('s_' + k))}</strong>${d.steps[k] ? '' : `<br><span class="muted">${esc(tx('h_' + k))}</span>`}</li>`).join('')}</ul>
        ${receiveHtml(rc)}<div class="actions"><button class="btn small" data-action="tn-feedback">${esc(tx('send'))}</button></div></div>`;
    } catch { /* card simply stays hidden */ }
  }

  function receiveHtml(rc) {
    if (!rc || !rc.enabled) return '';
    const note = rc.notice === 'invite' ? `<p class="hint">${esc(tx('rc_invite'))}</p>` : rc.notice === 'received' ? `<p><strong>${esc(tx('rc_got'))}</strong></p>` : '';
    if (rc.state === 'available') return `<div class="tn-rc">${note}<p class="muted">${esc(tx('rc_note'))}</p><button class="btn small" data-action="tn-receive">${esc(tx('rc_btn'))}</button></div>`;
    if (rc.state === 'received') return `<div class="tn-rc">${note || `<p>${esc(tx('rc_got'))}</p>`}</div>`;
    if (rc.state === 'pending') return `<div class="tn-rc"><p>${esc(tx('rc_pending'))}</p></div>`;
    if (rc.state === 'full') return `<div class="tn-rc"><p class="muted">${esc(tx('rc_full'))}</p></div>`;
    if (rc.state === 'closed') return `<div class="tn-rc"><p class="muted">${esc(tx('rc_closed'))}</p></div>`;
    return '';
  }

  const csvFetch = async () => {
    const res = await fetch('/api/test/admin/summary.csv', { headers: { Authorization: 'Bearer ' + C.state.token } });
    if (!res.ok) throw new Error('csv');
    const url = URL.createObjectURL(await res.blob()); const a = document.createElement('a'); a.href = url; a.download = 'testnet-testers.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  };
  const stepMark = (p) => (p.steps ? STEPS.map((k) => (p.steps[k] ? '●' : '○')).join('') : '—');
  const when = (v) => (v ? new Date(v).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—');
  const CAT_FR = { login: 'Connexion', payment: 'Paiement', tutor: 'Professeur', display: 'Affichage', other: 'Autre' };

  // Owner (French only): testers list, dashboard, health and payment incidents. Only on Testnet.
  async function mountAdmin(el) {
    if (!el || !(await isTestnet())) return;
    try {
      const [sum, tl, inc, h, rcv, aih] = await Promise.all([C.api('/test/admin/summary'), C.api('/test/admin/testers'), C.api('/academy/admin/incidents'), ready(), C.api('/test/admin/receive'), C.api('/academy/admin/ai-health').catch(() => null)]);
      const row = (p) => `<tr><td>${esc(p.username)}${p.label ? `<br><span class="muted">${esc(p.label)}</span>` : ''}</td><td>${esc(when(p.first_login))}${p.not_yet ? '<br><span class="muted">pas encore connecté</span>' : ''}</td><td>${p.done}/${p.total}<br><span class="muted" style="letter-spacing:1px">${stepMark(p)}</span></td><td>${esc(p.plan || '—')}<br>${esc(p.sub_status || '—')}${p.paid_at ? `<br>${esc(when(p.paid_at))}` : ''}</td><td>${p.messages_today}</td><td>${p.feedback}</td></tr>`;
      const table = (rows) => `<div style="overflow-x:auto"><table class="tn-table" style="width:100%;font-size:.85rem"><tr><th>Pionnier</th><th>1re connexion</th><th>Étapes</th><th>Abonnement</th><th>Msg auj.</th><th>Retours</th></tr>${rows.map(row).join('')}</table></div>`;
      const quota = sum.ai_quota_429_last_hour > 5;
      el.innerHTML = `
        <details class="card" open><summary><strong>7. Test des 5 Pionniers — ${sum.paid_testers} sur ${sum.needed} ont payé</strong></summary>
          <p><strong>${sum.paid_testers} sur ${sum.needed} testeurs ont payé avec succès</strong> (abonnement payé avec identifiant de paiement et txid).</p>
          <p>IA : <b>${h.ai_ready ? 'prête' : 'NON configurée'}</b> · Base : <b>${h.db ? 'ok' : 'erreur'}</b> · Version ${esc(h.version)}${quota ? `<br><b>Quota IA atteint : les testeurs peuvent être bloqués</b> (${sum.ai_quota_429_last_hour} erreurs 429 en 1 h)` : ''}</p>
          ${sum.testers.length ? table(sum.testers) : '<p class="muted">Aucun testeur listé.</p>'}
          ${sum.others.length ? `<h3>Autres comptes</h3>${table(sum.others)}` : ''}
          <div class="actions"><button class="btn small alt" data-action="tn-csv">Exporter en CSV</button></div></details>
        ${aih ? `<details class="card"><summary><strong>Santé IA — ${aih.keys.filter((k) => k.state === 'ready').length}/${aih.keys.length} clés prêtes</strong></summary>
          <p>Modèle : <b>${esc(aih.model || '—')}</b> · Réponses aujourd'hui : <b>${aih.answers_today}</b> · Appels (jour Pacifique) : <b>${aih.calls_today}</b> · Jetons : <b>${aih.tokens_today}</b> · En cours : ${aih.inflight}/${aih.max_concurrency}${aih.queued ? ` (file : ${aih.queued})` : ''}</p>
          <div style="overflow-x:auto"><table class="tn-table" style="width:100%;font-size:.85rem"><tr><th>Clé</th><th>État</th><th>Appels</th><th>429</th><th>Refus</th></tr>${aih.keys.map((k) => `<tr><td>${esc(k.label)}</td><td>${k.state === 'ready' ? 'prête' : k.state === 'cooling' ? 'en pause ' + k.wait_s + ' s' : 'refusée'}</td><td>${k.ok}/${k.calls}</td><td>${k.quota_429}</td><td>${k.refused}</td></tr>`).join('')}</table></div>
          <p class="muted">Le quota Google est compté par projet, pas par clé : plusieurs clés d'un même projet ne servent pas. Aucune clé n'est affichée.</p></details>` : ''}
        <details class="card"><summary><strong>8. Testeurs (${tl.testers.length}/${tl.max})</strong></summary>
          ${tl.testers.length ? tl.testers.map((x) => `<p>${esc(x.pi_username)} ${x.label ? `<span class="muted">(${esc(x.label)})</span>` : ''} <button class="btn small danger" data-action="tn-del" data-id="${esc(x.id)}">Retirer</button></p>`).join('')
            : `<p class="muted">Liste vide. Pour ajouter 5 testeurs : demandez à chacun son nom d'utilisateur Pi exact, saisissez-le ci-dessous, puis appuyez sur Ajouter. Faites-le cinq fois.</p>`}
          <label>Nom d'utilisateur Pi</label><input id="tn-user" maxlength="40" autocomplete="off"><label>Libellé (facultatif)</label><input id="tn-label" maxlength="60">
          <div class="actions"><button class="btn small" data-action="tn-add">Ajouter</button></div></details>
        <details class="card"><summary><strong>9. Retours des testeurs (${sum.feedback.length})</strong></summary>
          <select id="tn-cat"><option value="">Toutes les catégories</option>${Object.keys(CAT_FR).map((k) => `<option value="${k}">${CAT_FR[k]}</option>`).join('')}</select>
          <div id="tn-fb">${fbHtml(sum.feedback, '')}</div></details>
        <details class="card"><summary><strong>11. Test de réception (${rcv.rows.length}/${rcv.max})${rcv.closed ? ' — clôturé' : ''}</strong></summary>
          <p class="muted">Fonction ${rcv.enabled ? 'activée' : 'désactivée (il manque TEST_RECEIVE_ENABLED, PI_API_KEY ou WALLET_PRIVATE_SEED dans Render)'} · montant ${esc(rcv.amount)} Test-Pi par pionnier${rcv.closed ? ` · clôturé le ${esc(when(rcv.closed_at))} par ${esc(rcv.closed_by)}` : ''}</p>
          <div style="overflow-x:auto"><table class="tn-table" style="width:100%;font-size:.85rem"><tr><th>Pionnier</th><th>Date</th><th>Montant</th><th>Statut</th><th>txid</th><th>Erreur</th></tr>${rcv.rows.map((x) => `<tr><td>${esc(x.username)}</td><td>${esc(when(x.created_at))}</td><td>${esc(Number(x.amount))}</td><td>${esc(x.status)}</td><td>${esc(x.txid ? String(x.txid).slice(0, 10) + '…' : '—')}</td><td>${esc(x.last_error || '—')}</td></tr>`).join('')}</table></div>
          ${rcv.closed ? '' : '<div class="actions"><button class="btn small danger" data-action="tn-close">Clôturer les tests</button></div>'}</details>
        <details class="card"><summary><strong>10. Incidents de paiement (${inc.incidents.filter((i) => i.status === 'open').length} ouverts)</strong></summary>
          ${inc.incidents.map((i) => `<div class="card"><p><b>${esc(i.username)}</b> · ${esc(i.kind)} · ${esc(i.status)} · ${esc(when(i.created_at))}</p><p class="muted">${esc(i.note)}</p>${i.status === 'open' ? `<button class="btn small" data-action="tn-recheck" data-id="${esc(i.id)}">Revérifier</button>` : ''}</div>`).join('') || '<p class="muted">Aucun incident.</p>'}</details>`;
      sumCache = sum;
      const sel = document.getElementById('tn-cat'); if (sel) sel.addEventListener('change', () => { document.getElementById('tn-fb').innerHTML = fbHtml(sumCache.feedback, sel.value); });
    } catch { el.innerHTML = ''; }
  }
  let sumCache = null;
  const fbHtml = (list, cat) => list.filter((f) => !cat || f.category === cat).map((f) => `<div class="card"><p class="muted">${esc(f.username)} · ${esc(CAT_FR[f.category] || f.category)} · ${esc(when(f.created_at))} · v${esc(f.app_version)}</p><p style="white-space:pre-wrap">${esc(f.text)}</p></div>`).join('') || '<p class="muted">Aucun retour.</p>';

  function init(ctx) {
    C = ctx; const a = C.actions;
    a['tn-guide'] = () => C.openModal(guideHtml());
    a['tn-feedback'] = () => C.openModal(`<h2>${esc(tx('fb_title'))}</h2><label>${esc(tx('cat'))}</label><select id="tn-fcat">${['login', 'payment', 'tutor', 'display', 'other'].map((k) => `<option value="${k}">${esc(tx('c_' + k))}</option>`).join('')}</select>
      <textarea id="tn-ftext" maxlength="500" rows="5" placeholder="${esc(tx('ph'))}"></textarea>
      <div class="actions"><button class="btn small" data-action="tn-send">${esc(tx('send'))}</button><button class="btn small alt" data-action="close-modal">${esc(tx('cancel'))}</button></div>`);
    a['tn-send'] = async () => {
      const text = (document.getElementById('tn-ftext') || {}).value || ''; const category = (document.getElementById('tn-fcat') || {}).value || 'other';
      if (!text.trim()) return;
      try { await C.api('/test/feedback', { method: 'POST', body: { category, text } }); C.toast(tx('thanks')); document.getElementById('modal').hidden = true; document.getElementById('modal').innerHTML = ''; mountMe(document.getElementById('tn-card')); }
      catch { C.toast(tx('fail'), true); }
    };
    // Asks Pi for the permissions an app-to-user payment needs. Nothing is sent to the server if the user refuses or the account differs.
    async function askReceiveScopes() {
      const fail = (code) => Object.assign(new Error(code), { code });
      if (!window.Pi || !window.Pi.authenticate) throw fail('pay_auth_failed');
      let incomplete = null; let auth;
      try { auth = await window.Pi.authenticate(['username', 'payments', 'wallet_address'], (p) => { incomplete = p; }); } catch { throw fail('pay_auth_failed'); }
      if (!auth || !auth.accessToken) throw fail('pay_auth_failed');
      const piName = auth.user && auth.user.username; const me = C.state.user && C.state.user.username;
      if (piName && me && String(piName).toLowerCase() !== String(me).toLowerCase()) throw fail('pay_auth_mismatch');
      if (incomplete) { try { await C.api('/payments/incomplete', { method: 'POST', body: { payment: incomplete } }); } catch { /* retried later */ } }
    }
    a['tn-receive'] = async (el) => {
      if (el) { el.disabled = true; el.textContent = tx('rc_sending'); }
      try {
        // Pi only sends to a user who granted "payments" AND "wallet_address" in this session (else: missing_scope).
        await askReceiveScopes();
        await C.api('/test/receive', { method: 'POST' }); C.toast(tx('rc_got'));
      }
      catch (e) {
        if (e && e.code === 'missing_scope' && window.LLAcademy && window.LLAcademy._pay.resetPayAuth) window.LLAcademy._pay.resetPayAuth();
        C.toast(tx('rc_e_' + (e.code || 'other')) || tx('rc_e_other'), true);
      }
      mountMe(document.getElementById('tn-card'));
    };
    a['tn-close'] = async () => { if (!confirm('Clôturer les tests de réception ?')) return; try { await C.api('/test/admin/receive/close', { method: 'POST' }); mountAdmin(document.getElementById('adm-test')); } catch { C.toast('Échec.', true); } };
    a['tn-csv'] = async () => { try { await csvFetch(); } catch { C.toast('Export impossible.', true); } };
    a['tn-add'] = async () => { try { await C.api('/test/admin/testers', { method: 'POST', body: { pi_username: (document.getElementById('tn-user') || {}).value, label: (document.getElementById('tn-label') || {}).value } }); C.toast('Testeur ajouté.'); mountAdmin(document.getElementById('adm-test')); } catch { C.toast('Nom invalide ou liste pleine (10 max).', true); } };
    a['tn-del'] = async (el) => { try { await C.api(`/test/admin/testers/${encodeURIComponent(el.dataset.id)}`, { method: 'DELETE' }); mountAdmin(document.getElementById('adm-test')); } catch { C.toast('Échec.', true); } };
    a['tn-recheck'] = async (el) => { try { const r = await C.api(`/academy/admin/incidents/${encodeURIComponent(el.dataset.id)}/recheck`, { method: 'POST' }); C.toast(r.status === 'open' ? 'Toujours en attente côté Pi.' : 'Incident traité : ' + r.status); mountAdmin(document.getElementById('adm-test')); } catch { C.toast('Échec.', true); } };
  }
  window.LLTest = { init, mountMe, mountAdmin, isTestnet };
})();
