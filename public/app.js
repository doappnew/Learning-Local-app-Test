'use strict';
/* Learning Local - single page app (no build step). All user text is escaped before it reaches the DOM. */
(function () {
  // ---------------------------------------------------------------- i18n
  const I18N = {
    en: {
      nav_home: 'Home', nav_browse: 'Browse', nav_teach: 'Teach', nav_learning: 'Learning', nav_me: 'Me',
      sign_in: 'Sign in with Pi', sign_in_short: 'Sign in', price_label: 'Price', sign_out: 'Sign out', signing_in: 'Signing in...',
      open_in_pi: 'Open this app in Pi Browser to sign in and pay. You can still browse lessons here.',
      signin_failed: 'Sign-in did not work. Please try again in Pi Browser.',
      signin_needed: 'Please sign in with Pi first.',
      hero_title: 'Learn from people near you. Teach what you know.',
      hero_text: 'Book a lesson or share your skills, and pay in Pi. Simple, local, trusted.',
      browse_lessons: 'Browse lessons', start_teaching: 'Start teaching',
      categories: 'Categories', newest: 'Newest lessons', see_all: 'See all',
      requests_title: 'Community requests', requests_intro: 'Tell the community what you want to learn. Teachers can answer with a lesson.',
      how_title: 'How it works',
      how1_t: 'Find a lesson', how1_d: 'Search by subject, place or price.',
      how2_t: 'Pay in Pi', how2_d: 'Book in a few taps and pay securely with Pi.',
      how3_t: 'Learn and review', how3_d: 'Confirm the lesson and rate your teacher.',
      search: 'Search lessons', all_categories: 'All categories', any_format: 'Any format', sort_by: 'Sort by',
      sort_new: 'Newest', sort_rating: 'Best rated', sort_price_asc: 'Price: low to high', sort_price_desc: 'Price: high to low',
      mode_online: 'Online', mode_in_person: 'In person', mode_both: 'Online or in person',
      level_all: 'All levels', level_beginner: 'Beginner', level_intermediate: 'Intermediate', level_advanced: 'Advanced',
      no_lessons: 'No lessons yet. Be the first to teach something.', no_results: 'No lesson matches your search.',
      by: 'by', min: 'min', reviews: 'reviews', no_reviews: 'No reviews yet.',
      book: 'Book this lesson', book_pay: 'Pay with Pi', note_label: 'Message to the teacher (optional)',
      note_ph: 'Preferred time, your level, questions...', total: 'Total', secure_note: 'Payment is made in Pi inside Pi Browser. Your teacher is paid after you confirm the lesson.',
      own_lesson: 'This is your own lesson.', lesson_hidden: 'This lesson is hidden.',
      teach_title: 'Create a lesson', title: 'Title', description: 'Description', category: 'Category', level: 'Level',
      language: 'Language taught', format: 'Format', location: 'Place (city or area)', price: 'Price (Pi)', duration: 'Duration (minutes)',
      publish: 'Publish lesson', published: 'Lesson published!',
      title_ph: 'e.g. English conversation for beginners', desc_ph: 'What will students learn? What do you offer?',
      learning_title: 'My learning', teaching_title: 'My teaching', no_bookings: 'You have not booked a lesson yet.',
      pay_now: 'Pay now', cancel: 'Cancel', confirm_done: 'Confirm lesson done', leave_review: 'Leave a review',
      st_pending: 'Awaiting payment', st_paid: 'Paid', st_completed: 'Completed', st_cancelled: 'Cancelled',
      earned: 'Earned', in_progress: 'In progress', awaiting_payout: 'Payout pending', paid_out: 'Paid out',
      my_lessons: 'My lessons', sales: 'Bookings received', hide: 'Hide', show: 'Show', hidden: 'Hidden', sold: 'bookings',
      create_lesson: 'Create a lesson', no_sales: 'No paid bookings yet.', no_my_lessons: 'You have not published a lesson yet.',
      student: 'Student', payout_note: 'Payouts are sent to teachers by the Learning Local team after the student confirms the lesson.',
      post_request: 'Post a request', req_title_ph: 'e.g. Math help for BEPC exam', req_desc_ph: 'Details (optional)', budget: 'Budget (Pi, optional)',
      no_requests: 'No open requests yet.', close_request: 'Close', request_posted: 'Request posted!', requested_by: 'Requested by', offer_lesson: 'Offer a lesson',
      me_title: 'My account', signed_as: 'Signed in as', language_label: 'Language', about: 'About Learning Local', privacy: 'Privacy policy', terms: 'Terms of use',
      delete_account: 'Delete my account', delete_confirm: 'Delete your account? Your lessons will be hidden and your personal details removed. This cannot be undone.',
      deleted: 'Your account was deleted.', admin: 'Admin: payouts',
      payouts_title: 'Payouts to send', mark_paid: 'Mark as paid', txid_ph: 'Transaction ID (optional)', no_payouts: 'No payouts waiting.', marked: 'Marked as paid.',
      about_title: 'About Learning Local',
      about_p1: 'Learning Local connects people who want to learn with neighbours who can teach: languages, school subjects, digital skills, trades and more.',
      about_p2: 'Everything runs on Pi: you sign in with your Pi account and pay in Pi. We only keep your Pi username and the records of your lessons and payments.',
      thanks_paid: 'Payment received. Your lesson is booked!', pay_cancelled: 'Payment cancelled.', pay_error: 'The payment could not be completed. If Pi charged you, it will be recovered at your next sign-in.',
      rate_title: 'Rate this lesson', comment_ph: 'Share a few words (optional)', send: 'Send', thanks_review: 'Thank you for your review!',
      confirm_done_q: 'Confirm that the lesson took place? Your teacher will then be paid.', done_ok: 'Thank you! Your teacher will be paid.',
      cancel_q: 'Cancel this booking?', cancelled_ok: 'Booking cancelled.', close: 'Close', loading_err: 'Could not load. Check your connection and try again.',
      retry: 'Retry', hidden_ok: 'Updated.', members_only: 'Sign in to continue.',
      err_unauthorized: 'Please sign in again.', err_own_lesson: 'You cannot book your own lesson.', err_lesson_unavailable: 'This lesson is not available.',
      err_lesson_limit: 'You reached the limit of active lessons.', err_request_limit: 'You reached the limit of open requests.',
      err_already_reviewed: 'You already reviewed this lesson.', err_not_paid: 'This booking is not paid yet.', err_forbidden: 'Not allowed.',
      err_pi_unavailable: 'Pi is not responding right now. Please try again.', err_pi_verification_failed: 'Pi could not verify your account. Please try again.',
      err_generic: 'Something went wrong. Please try again.', err_validation: 'Please check the form: some values are missing or invalid.'
    },
    fr: {
      nav_home: 'Accueil', nav_browse: 'Cours', nav_teach: 'Enseigner', nav_learning: 'Mes cours', nav_me: 'Moi',
      sign_in: 'Connexion avec Pi', sign_in_short: 'Connexion', price_label: 'Prix', sign_out: 'Se déconnecter', signing_in: 'Connexion...',
      open_in_pi: 'Ouvrez cette application dans Pi Browser pour vous connecter et payer. Vous pouvez quand même parcourir les cours ici.',
      signin_failed: "La connexion n'a pas marché. Réessayez dans Pi Browser.",
      signin_needed: "Connectez-vous d'abord avec Pi.",
      hero_title: 'Apprenez auprès de gens près de chez vous. Enseignez ce que vous savez.',
      hero_text: 'Réservez un cours ou partagez vos compétences, et payez en Pi. Simple, local, de confiance.',
      browse_lessons: 'Voir les cours', start_teaching: 'Commencer à enseigner',
      categories: 'Catégories', newest: 'Derniers cours', see_all: 'Tout voir',
      requests_title: 'Demandes de la communauté', requests_intro: 'Dites à la communauté ce que vous voulez apprendre. Les professeurs peuvent répondre avec un cours.',
      how_title: 'Comment ça marche',
      how1_t: 'Trouvez un cours', how1_d: 'Cherchez par matière, lieu ou prix.',
      how2_t: 'Payez en Pi', how2_d: 'Réservez en quelques appuis et payez en sécurité avec Pi.',
      how3_t: 'Apprenez et notez', how3_d: 'Confirmez le cours et notez votre professeur.',
      search: 'Rechercher un cours', all_categories: 'Toutes les catégories', any_format: 'Tous formats', sort_by: 'Trier par',
      sort_new: 'Plus récents', sort_rating: 'Mieux notés', sort_price_asc: 'Prix croissant', sort_price_desc: 'Prix décroissant',
      mode_online: 'En ligne', mode_in_person: 'En personne', mode_both: 'En ligne ou en personne',
      level_all: 'Tous niveaux', level_beginner: 'Débutant', level_intermediate: 'Intermédiaire', level_advanced: 'Avancé',
      no_lessons: "Aucun cours pour l'instant. Soyez le premier à enseigner.", no_results: 'Aucun cours ne correspond à votre recherche.',
      by: 'par', min: 'min', reviews: 'avis', no_reviews: "Pas encore d'avis.",
      book: 'Réserver ce cours', book_pay: 'Payer avec Pi', note_label: 'Message au professeur (facultatif)',
      note_ph: 'Horaire souhaité, votre niveau, questions...', total: 'Total', secure_note: 'Le paiement se fait en Pi dans Pi Browser. Le professeur est payé après votre confirmation du cours.',
      own_lesson: "C'est votre propre cours.", lesson_hidden: 'Ce cours est masqué.',
      teach_title: 'Créer un cours', title: 'Titre', description: 'Description', category: 'Catégorie', level: 'Niveau',
      language: 'Langue enseignée', format: 'Format', location: 'Lieu (ville ou quartier)', price: 'Prix (Pi)', duration: 'Durée (minutes)',
      publish: 'Publier le cours', published: 'Cours publié !',
      title_ph: "ex. Conversation en anglais pour débutants", desc_ph: "Qu'apprendront les élèves ? Que proposez-vous ?",
      learning_title: 'Mes cours suivis', teaching_title: 'Mon enseignement', no_bookings: "Vous n'avez pas encore réservé de cours.",
      pay_now: 'Payer maintenant', cancel: 'Annuler', confirm_done: 'Confirmer le cours', leave_review: 'Donner un avis',
      st_pending: 'En attente de paiement', st_paid: 'Payé', st_completed: 'Terminé', st_cancelled: 'Annulé',
      earned: 'Gagné', in_progress: 'En cours', awaiting_payout: 'Paiement en attente', paid_out: 'Déjà versé',
      my_lessons: 'Mes cours proposés', sales: 'Réservations reçues', hide: 'Masquer', show: 'Afficher', hidden: 'Masqué', sold: 'réservations',
      create_lesson: 'Créer un cours', no_sales: 'Aucune réservation payée pour le moment.', no_my_lessons: "Vous n'avez pas encore publié de cours.",
      student: 'Élève', payout_note: "Les paiements aux professeurs sont envoyés par l'équipe Learning Local après la confirmation de l'élève.",
      post_request: 'Publier une demande', req_title_ph: 'ex. Aide en maths pour le BEPC', req_desc_ph: 'Détails (facultatif)', budget: 'Budget (Pi, facultatif)',
      no_requests: 'Aucune demande ouverte pour le moment.', close_request: 'Fermer', request_posted: 'Demande publiée !', requested_by: 'Demandé par', offer_lesson: 'Proposer un cours',
      me_title: 'Mon compte', signed_as: 'Connecté en tant que', language_label: 'Langue', about: 'À propos de Learning Local', privacy: 'Politique de confidentialité', terms: "Conditions d'utilisation",
      delete_account: 'Supprimer mon compte', delete_confirm: 'Supprimer votre compte ? Vos cours seront masqués et vos données personnelles retirées. Action irréversible.',
      deleted: 'Votre compte a été supprimé.', admin: 'Admin : paiements',
      payouts_title: 'Paiements à envoyer', mark_paid: 'Marquer comme payé', txid_ph: 'ID de transaction (facultatif)', no_payouts: 'Aucun paiement en attente.', marked: 'Marqué comme payé.',
      about_title: 'À propos de Learning Local',
      about_p1: "Learning Local met en relation ceux qui veulent apprendre et des voisins qui peuvent enseigner : langues, matières scolaires, informatique, métiers et plus encore.",
      about_p2: "Tout fonctionne avec Pi : vous vous connectez avec votre compte Pi et payez en Pi. Nous ne gardons que votre nom d'utilisateur Pi et les traces de vos cours et paiements.",
      thanks_paid: 'Paiement reçu. Votre cours est réservé !', pay_cancelled: 'Paiement annulé.', pay_error: "Le paiement n'a pas pu aboutir. Si Pi vous a débité, il sera récupéré à votre prochaine connexion.",
      rate_title: 'Notez ce cours', comment_ph: 'Quelques mots (facultatif)', send: 'Envoyer', thanks_review: 'Merci pour votre avis !',
      confirm_done_q: 'Confirmer que le cours a eu lieu ? Le professeur sera alors payé.', done_ok: 'Merci ! Le professeur sera payé.',
      cancel_q: 'Annuler cette réservation ?', cancelled_ok: 'Réservation annulée.', close: 'Fermer', loading_err: 'Chargement impossible. Vérifiez votre connexion et réessayez.',
      retry: 'Réessayer', hidden_ok: 'Mis à jour.', members_only: 'Connectez-vous pour continuer.',
      err_unauthorized: 'Reconnectez-vous.', err_own_lesson: 'Vous ne pouvez pas réserver votre propre cours.', err_lesson_unavailable: "Ce cours n'est plus disponible.",
      err_lesson_limit: 'Vous avez atteint la limite de cours actifs.', err_request_limit: 'Vous avez atteint la limite de demandes ouvertes.',
      err_already_reviewed: 'Vous avez déjà donné votre avis.', err_not_paid: "Cette réservation n'est pas encore payée.", err_forbidden: 'Action non autorisée.',
      err_pi_unavailable: 'Pi ne répond pas pour le moment. Réessayez.', err_pi_verification_failed: "Pi n'a pas pu vérifier votre compte. Réessayez.",
      err_generic: "Une erreur s'est produite. Réessayez.", err_validation: 'Vérifiez le formulaire : des valeurs sont manquantes ou invalides.'
    },
  };
  if (window.LL_I18N_EXTRA) { Object.assign(I18N.en, window.LL_I18N_EXTRA.en); Object.assign(I18N.fr, window.LL_I18N_EXTRA.fr); }
  const CAT_FR = {
    'Languages': 'Langues', 'Math & Science': 'Maths et sciences', 'Technology & Coding': 'Informatique et code',
    'Business & Finance': 'Commerce et finance', 'Arts & Music': 'Arts et musique', 'Trades & Skills': 'Métiers et savoir-faire',
    'Exam Prep': 'Préparation aux examens', 'Kids & School': 'Enfants et école', 'Health & Wellness': 'Santé et bien-être', 'Other': 'Autres',
  };
  const CAT_ICON = {
    'Languages': '🗣️', 'Math & Science': '🧮', 'Technology & Coding': '💻', 'Business & Finance': '📈', 'Arts & Music': '🎨',
    'Trades & Skills': '🛠️', 'Exam Prep': '📝', 'Kids & School': '🎒', 'Health & Wellness': '🌿', 'Other': '✨',
  };

  // ---------------------------------------------------------------- helpers
  const $ = (s, el) => (el || document).querySelector(s);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage can be unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const state = {
    lang: store.get('ll_lang') || ((navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en'),
    token: store.get('ll_token'), user: null,
    categories: ['Languages', 'Math & Science', 'Technology & Coding', 'Business & Finance', 'Arts & Music', 'Trades & Skills', 'Exam Prep', 'Kids & School', 'Health & Wellness', 'Other'],
    pendingIncomplete: null, paying: false, rid: 0, cities: [], policy: null, network: 'testnet',
  };
  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
  const catName = (c) => (state.lang === 'fr' ? CAT_FR[c] || c : c);
  const modeName = (m) => t('mode_' + m);
  const fmtPrice = (n) => `${Number(n).toLocaleString(state.lang, { maximumFractionDigits: 4 })} Pi`;
  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(state.lang, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const fmtDay = (d) => new Date(d).toLocaleDateString(state.lang, { weekday: 'short', day: 'numeric', month: 'short' });
  const fmtTime = (d) => new Date(d).toLocaleTimeString(state.lang, { hour: '2-digit', minute: '2-digit' });
  const fmtWhen = (d) => `${fmtDay(d)} · ${fmtTime(d)}`;
  const localDayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
  const cityLabel = (name, country) => (name ? (country ? `${name}, ${country}` : name) : '');
  const stars = (n) => { const r = Math.round(n); return '★★★★★'.slice(0, r) + '☆☆☆☆☆'.slice(0, 5 - r); };
  const isPiBrowser = () => /PiBrowser/i.test(navigator.userAgent || '');

  let toastTimer;
  function toast(msg, isErr) {
    const el = $('#toast');
    el.textContent = msg; el.className = 'toast' + (isErr ? ' err' : ''); el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }
  function errText(e) {
    const code = e && e.code;
    if (code && I18N.en['err_' + code]) return t('err_' + code);
    if (e && e.status === 400) return t('err_validation');
    return t('err_generic');
  }

  async function api(path, opts) {
    const o = opts || {};
    const res = await fetch('/api' + path, {
      method: o.method || 'GET',
      headers: { 'Content-Type': 'application/json', ...(state.token ? { Authorization: 'Bearer ' + state.token } : {}) },
      body: o.body ? JSON.stringify(o.body) : undefined,
    });
    let data = null; try { data = await res.json(); } catch { /* empty */ }
    if (!res.ok) {
      const err = new Error((data && data.error) || 'error'); err.status = res.status; err.code = data && data.error;
      if (res.status === 401 && state.token) signOutLocal();
      throw err;
    }
    return data;
  }

  // ---------------------------------------------------------------- Pi auth & payments
  let piReady = false;
  function initPi() {
    if (piReady) return true;
    if (window.Pi && typeof window.Pi.init === 'function') {
      try { window.Pi.init({ version: '2.0' }); piReady = true; } catch { /* not inside Pi Browser */ }
    }
    return piReady;
  }

  function onIncompletePaymentFound(payment) { state.pendingIncomplete = payment; }

  async function signIn() {
    if (!isPiBrowser() || !initPi()) { toast(t('open_in_pi'), true); return false; }
    const btn = $('#auth-btn'); btn.disabled = true; btn.textContent = t('signing_in');
    try {
      const auth = await window.Pi.authenticate(['username', 'payments'], onIncompletePaymentFound);
      const r = await api('/auth', { method: 'POST', body: { accessToken: auth.accessToken } });
      state.token = r.token; state.user = r.user; store.set('ll_token', r.token);
      try { state.user = await api('/me'); } catch { /* keep basic user */ }
      if (state.pendingIncomplete) {
        const p = state.pendingIncomplete; state.pendingIncomplete = null;
        api('/payments/incomplete', { method: 'POST', body: { payment: p } }).catch(() => {});
      }
      $('#toast').hidden = true;
      renderAuth(); route();
      return true;
    } catch (e) {
      toast(e && e.code ? errText(e) : t('signin_failed'), true);
      return false;
    } finally { btn.disabled = false; renderAuth(); }
  }

  function signOutLocal() { state.token = null; state.user = null; store.del('ll_token'); renderAuth(); }

  async function restoreSession() {
    if (!state.token) return;
    try { state.user = await api('/me'); } catch { state.user = null; }
    renderAuth();
  }

  function renderAuth() {
    const btn = $('#auth-btn');
    if (state.user) { btn.textContent = '@' + state.user.username; btn.dataset.action = 'go-me'; btn.className = 'btn small alt'; }
    else { btn.textContent = t('sign_in_short'); btn.dataset.action = 'sign-in'; btn.className = 'btn small'; }
    const banner = $('#pi-banner');
    banner.hidden = isPiBrowser();
    banner.textContent = t('open_in_pi');
    const tn = $('#testnet-banner');
    if (tn) { tn.textContent = t('testnet_banner'); tn.hidden = state.network !== 'testnet'; document.body.classList.toggle('testnet', !tn.hidden); }
  }

  function startPayment(booking, title) {
    if (!isPiBrowser() || !initPi()) { toast(t('open_in_pi'), true); return; }
    if (state.paying) return;
    state.paying = true;
    const release = () => { state.paying = false; api('/payments/abandon', { method: 'POST', body: { bookingId: booking.id } }).catch(() => {}); };
    window.Pi.createPayment({
      amount: Number(booking.price_pi),
      memo: ('Learning Local: ' + title).slice(0, 80),
      metadata: { bookingId: booking.id },
    }, {
      onReadyForServerApproval: (paymentId) => api('/payments/approve', { method: 'POST', body: { paymentId, bookingId: booking.id } })
        .catch((e) => { toast(errText(e), true); }),
      onReadyForServerCompletion: (paymentId, txid) => api('/payments/complete', { method: 'POST', body: { paymentId, txid } })
        .then((r) => {
          state.paying = false; closeModal();
          toast(r && r.slot_lost ? t('slot_lost') : t('thanks_paid'), !!(r && r.slot_lost));
          location.hash = '#/booking/' + booking.id; route();
        })
        .catch((e) => { state.paying = false; toast(errText(e), true); }),
      onCancel: () => { release(); toast(t('pay_cancelled')); },
      onError: () => { release(); toast(t('pay_error'), true); },
    });
  }

  // ---------------------------------------------------------------- UI building blocks
  const view = () => $('#view');
  const loading = () => { view().innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>'; };
  const failed = (retry) => {
    view().innerHTML = `<div class="empty"><p>${esc(t('loading_err'))}</p><button class="btn alt" data-action="${retry || 'reload'}">${esc(t('retry'))}</button></div>`;
  };
  function needSignIn() {
    view().innerHTML = `<div class="empty"><p>${esc(t('members_only'))}</p><button class="btn" data-action="sign-in">${esc(t('sign_in'))}</button></div>`;
  }
  const emptyBlock = (text, cta) => `<div class="empty"><p>${esc(text)}</p>${cta || ''}</div>`;
  function openModal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

  function avatar(userId, hasPhoto, name, size) {
    const s = size || 40;
    if (hasPhoto && userId) return `<img class="avatar" width="${s}" height="${s}" src="/api/users/${esc(userId)}/photo" alt="">`;
    return `<span class="avatar ph" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.45)}px">${esc((name || '?').trim().charAt(0).toUpperCase())}</span>`;
  }
  const cityOptions = (sel, anyLabel) => (anyLabel ? `<option value="">${esc(anyLabel)}</option>` : '') +
    state.cities.map((c) => `<option value="${c.id}"${String(c.id) === String(sel) ? ' selected' : ''}>${esc(cityLabel(c.name, c.country))}</option>`).join('');
  const catOptions = (sel, withAll) => (withAll ? `<option value="">${esc(t('all_categories'))}</option>` : '') +
    state.categories.map((c) => `<option value="${esc(c)}"${c === sel ? ' selected' : ''}>${esc(catName(c))}</option>`).join('');
  const modeOptions = (sel, withAny) => (withAny ? `<option value="">${esc(t('any_format'))}</option>` : '') +
    ['online', 'in_person', 'both'].map((m) => `<option value="${m}"${m === sel ? ' selected' : ''}>${esc(modeName(m))}</option>`).join('');

  function lessonCard(l) {
    const where = [l.city ? cityLabel(l.city, '') : '', l.location].filter(Boolean).join(' · ');
    return `<a class="card" href="#/lesson/${esc(l.id)}">
      <div class="lesson-top"><h3>${esc(l.title)}</h3><div class="price">${esc(fmtPrice(l.price_pi))}</div></div>
      <div class="meta who">${avatar(l.tutor_id, l.tutor_has_photo, l.tutor, 26)}<span>${esc(l.tutor)}</span><span class="tag">${esc(catName(l.category))}</span></div>
      <div class="meta"><span>${esc(modeName(l.mode))}${where ? ' · ' + esc(where) : ''}</span>${l.distance_km != null ? `<span>📍 ${esc(l.distance_km)} ${esc(t('away'))}</span>` : ''}<span>${esc(l.duration_min)} ${esc(t('min'))}</span>
        ${l.review_count ? `<span><span class="stars">${stars(l.rating)}</span> ${esc(l.rating)} (${esc(l.review_count)})</span>` : ''}</div>
    </a>`;
  }

  // Status presentation shared by every booking view.
  const STATUS_CLASS = { paid: 'ok', confirmed: 'ok', completed: 'ok', refunded: 'grey', cancelled: 'grey', pending: 'warn', disputed: 'bad' };
  function statusTags(b) {
    let out = `<span class="tag ${STATUS_CLASS[b.status] || 'grey'}">${esc(t('st_' + b.status))}</span>`;
    if (b.refund_status === 'pending') out += ` <span class="tag warn">${esc(t('refund_pending'))}</span>`;
    if (b.payout_status === 'paid') out += ` <span class="tag ok">${esc(t('payout_done'))}</span>`;
    else if (b.payout_status === 'pending') out += ` <span class="tag warn">${esc(t('payout_pending'))}</span>`;
    return out;
  }
  function tracker(b) {
    if (['cancelled', 'refunded', 'disputed'].includes(b.status)) return '';
    const idx = b.payout_status === 'paid' ? 4 : { pending: 0, paid: 1, confirmed: 2, completed: 3 }[b.status] || 0;
    return `<ol class="track">${['pending', 'paid', 'confirmed', 'completed', 'teacher_paid'].map((k, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}"><i></i><span>${esc(t('track_' + k))}</span></li>`).join('')}</ol>`;
  }

  function bookingCard(b, role) {
    const other = role === 'tutor' ? `${t('learner')}: ${b.learner}` : `${t('by')} ${b.tutor}`;
    return `<a class="card" href="#/booking/${esc(b.id)}">
      <div class="lesson-top"><h3>${esc(b.title)}</h3><div class="price">${esc(fmtPrice(b.price_pi))}</div></div>
      <div class="meta"><span>📅 ${esc(fmtWhen(b.starts_at))}</span><span>${esc(other)}</span></div>
      <div class="meta">${statusTags(b)}</div></a>`;
  }

  // ---------- Home hero: endless random slideshow ----------
  const HERO_IMAGES = ['/img/hero-1.jpg', '/img/hero-2.jpg', '/img/hero-3.jpg', '/img/hero-4.jpg', '/img/hero-5.jpg'];
  // Focus point per image (the first one keeps the app logo in view on narrow phone screens).
  const HERO_POS = ['82% 40%', '55% 30%', '50% 30%', '50% 35%', '50% 30%'];
  let heroTimer = null;
  function startHero() {
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
    const root = document.getElementById('hero');
    if (!root) return;
    const slides = [...root.querySelectorAll('.slide')];
    const dots = [...root.querySelectorAll('.hero-dots i')];
    slides.forEach((s, n) => { s.style.backgroundImage = `url(${HERO_IMAGES[n]})`; s.style.backgroundPosition = HERO_POS[n] || 'center'; });
    const shuffle = (arr) => { for (let n = arr.length - 1; n > 0; n--) { const r = Math.floor(Math.random() * (n + 1)); [arr[n], arr[r]] = [arr[r], arr[n]]; } return arr; };
    let queue = [];
    let current = -1;
    const show = (n) => {
      slides.forEach((s, x) => {
        s.classList.toggle('on', x === n);
        if (x === n) {
          s.style.setProperty('--dx', (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random() * 1.5) + '%');
          s.style.setProperty('--dy', (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random()) + '%');
          s.style.setProperty('--kb', (13 + Math.random() * 4).toFixed(1) + 's');
        }
      });
      dots.forEach((d, x) => d.classList.toggle('on', x === n));
      current = n;
    };
    const next = () => {
      if (!document.getElementById('hero')) { clearInterval(heroTimer); heroTimer = null; return; }
      if (!queue.length) { queue = shuffle(slides.map((_, n) => n).filter((n) => n !== current)); }
      show(queue.shift());
    };
    show(0); // the first image is always the teacher with the app logo
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) heroTimer = setInterval(next, 6500);
  }

  // ---------------------------------------------------------------- pages
  async function pageHome() {
    const my = state.rid;
    loading();
    try {
      const [ls, rq] = await Promise.all([api('/lessons?sort=newest'), api('/requests')]);
      if (my !== state.rid) return;
      view().innerHTML = `
        <section class="hero" id="hero">
          <div class="hero-slides">${HERO_IMAGES.map(() => '<div class="slide"></div>').join('')}</div>
          <div class="hero-dots">${HERO_IMAGES.map(() => '<i></i>').join('')}</div>
          <div class="hero-body">
            <h1>${esc(t('hero_title'))}</h1><p>${esc(t('hero_text'))}</p>
            <div class="row"><a class="btn warm" href="#/browse">${esc(t('browse_lessons'))}</a><a class="btn alt" href="#/teach">${esc(t('start_teaching'))}</a></div>
          </div>
        </section>
        <div class="section-head"><h2>${esc(t('why_title'))}</h2></div>
        <div class="why">${[['📍', 'why1'], ['π', 'why2'], ['🎓', 'why3'], ['🔒', 'why4']].map(([ic, k]) => `<div class="card"><div class="ic">${ic}</div><b>${esc(t(k + '_t'))}</b><p class="muted">${esc(t(k + '_d'))}</p></div>`).join('')}</div>
        <div class="section-head"><h2>${esc(t('categories'))}</h2></div>
        <div class="cats">${state.categories.map((c) => `<a class="cat" href="#/browse?category=${encodeURIComponent(c)}"><span class="ic">${CAT_ICON[c] || '✨'}</span>${esc(catName(c))}</a>`).join('')}</div>
        <div class="section-head"><h2>${esc(t('newest'))}</h2><a href="#/browse">${esc(t('see_all'))}</a></div>
        ${ls.lessons.length ? ls.lessons.slice(0, 6).map(lessonCard).join('') : emptyBlock(t('no_lessons'), `<a class="btn" href="#/teach">${esc(t('start_teaching'))}</a>`)}
        <div class="section-head"><h2>${esc(t('requests_title'))}</h2><a href="#/requests">${esc(t('see_all'))}</a></div>
        ${rq.requests.length ? rq.requests.slice(0, 3).map(requestCard).join('') : `<p class="muted">${esc(t('requests_intro'))}</p>`}
        <div class="section-head"><h2>${esc(t('how_title'))}</h2></div>
        <div class="card steps">
          ${[['1', 'how1_t', 'how1_d'], ['2', 'how2_t', 'how2_d'], ['3', 'how3_t', 'how3_d']].map(([n, a, b]) => `<div class="step"><div class="n">${n}</div><div><b>${esc(t(a))}</b><br><span class="muted">${esc(t(b))}</span></div></div>`).join('')}
        </div>`;
      startHero();
    } catch { if (my === state.rid) failed(); }
  }

  async function pageBrowse(query) {
    const my = state.rid;
    const params = new URLSearchParams(query || '');
    const f = { q: params.get('q') || '', category: params.get('category') || '', mode: params.get('mode') || '', sort: params.get('sort') || '',
      city: params.get('city') || '', radius: params.get('radius') || '50', online: params.get('online') || '' };
    view().innerHTML = `
      <h1>${esc(t('browse_lessons'))}</h1>
      <form class="filters" data-form="filter">
        <div class="wide"><input type="search" name="q" value="${esc(f.q)}" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}"></div>
        <select name="category" aria-label="${esc(t('category'))}">${catOptions(f.category, true)}</select>
        <select name="mode" aria-label="${esc(t('format'))}">${modeOptions(f.mode, true)}</select>
        <select name="city" aria-label="${esc(t('near_you'))}">${cityOptions(f.city, t('near_you'))}</select>
        <select name="radius" aria-label="${esc(t('radius'))}"${f.city ? '' : ' disabled'}>${[10, 25, 50, 100, 300].map((r) => `<option value="${r}"${String(r) === f.radius ? ' selected' : ''}>≤ ${r} ${esc(t('km'))}</option>`).join('')}</select>
        ${f.city ? `<label class="check wide"><input type="checkbox" name="online" value="1"${f.online ? ' checked' : ''}> ${esc(t('include_online'))}</label>` : ''}
        <select name="sort" class="wide" aria-label="${esc(t('sort_by'))}">
          ${[['', 'sort_new'], ['rating', 'sort_rating'], ['price_asc', 'sort_price_asc'], ['price_desc', 'sort_price_desc']].map(([v, k]) => `<option value="${v}"${f.sort === v ? ' selected' : ''}>${esc(t(k))}</option>`).join('')}
        </select>
      </form>
      <div id="results"><div class="skeleton"></div><div class="skeleton"></div></div>`;
    try {
      const qs = new URLSearchParams();
      ['q', 'category', 'mode', 'sort', 'city', 'online'].forEach((k) => { if (f[k]) qs.set(k, f[k]); });
      if (f.city) qs.set('radius', f.radius);
      const r = await api('/lessons?' + qs.toString());
      if (my !== state.rid) return;
      const filtered = f.q || f.category || f.mode || f.city;
      $('#results').innerHTML = r.lessons.length ? r.lessons.map(lessonCard).join('') : emptyBlock(filtered ? t('no_results') : t('no_lessons'), `<a class="btn" href="#/teach">${esc(t('start_teaching'))}</a>`);
    } catch { if (my === state.rid) $('#results').innerHTML = `<div class="empty"><p>${esc(t('loading_err'))}</p></div>`; }
  }

  async function pageLesson(id) {
    const my = state.rid;
    loading();
    try {
      const r = await api('/lessons/' + encodeURIComponent(id));
      if (my !== state.rid) return;
      const l = r.lesson;
      const mine = state.user && state.user.id === l.tutor_id;
      const where = [l.city ? cityLabel(l.city, l.country) : '', l.location].filter(Boolean).join(' · ');
      view().innerHTML = `
        <a href="#/browse">← ${esc(t('browse_lessons'))}</a>
        <div class="card" style="margin-top:10px">
          <div class="lesson-top"><h1>${esc(l.title)}</h1></div>
          <a class="tutor-line" href="#/tutor/${esc(l.tutor_id)}">${avatar(l.tutor_id, l.tutor_has_photo, l.tutor, 44)}<span><b>${esc(l.tutor)}</b><br><small class="muted">${esc(t('view_profile'))} →</small></span></a>
          <div class="meta"><span class="tag">${esc(catName(l.category))}</span><span class="tag grey">${esc(t('level_' + l.level))}</span></div>
          <div class="meta"><span>${esc(modeName(l.mode))}${where ? ' · 📍 ' + esc(where) : ''}</span><span>${esc(l.duration_min)} ${esc(t('min'))}</span><span>${esc(l.language)}</span>
            ${l.review_count ? `<span><span class="stars">${stars(l.rating)}</span> ${esc(l.rating)} (${esc(l.review_count)} ${esc(t('reviews'))})</span>` : ''}</div>
          <p style="margin-top:12px;white-space:pre-wrap">${esc(l.description)}</p>
          <div class="sum"><span>${esc(t('price_label'))}</span><span class="price">${esc(fmtPrice(l.price_pi))}</span></div>
          ${!l.active ? `<p class="muted">${esc(t('lesson_hidden'))}</p>` : mine ? `<p class="muted">${esc(t('own_lesson'))}</p>`
            : `<button class="btn block warm" data-action="open-book" data-id="${esc(l.id)}">${esc(t('book'))}</button>`}
        </div>
        <div class="card"><b>${esc(t('policy_title'))}</b><p class="muted" style="margin-top:6px">${esc(t('policy_text'))}</p></div>
        <h2>${esc(t('reviews'))}</h2>
        ${r.reviews.length ? r.reviews.map((v) => `<div class="review"><span class="stars">${stars(v.rating)}</span> <b>${esc(v.learner)}</b> <span class="muted">${esc(fmtDate(v.created_at))}</span>${v.comment ? `<p>${esc(v.comment)}</p>` : ''}</div>`).join('') : `<p class="muted">${esc(t('no_reviews'))}</p>`}`;
      state.currentLesson = l;
    } catch (e) { if (my !== state.rid) return; if (e.status === 404) view().innerHTML = emptyBlock(t('err_lesson_unavailable')); else failed(); }
  }

  async function pageTutor(id) {
    const my = state.rid;
    loading();
    try {
      const r = await api('/tutors/' + encodeURIComponent(id));
      if (my !== state.rid) return;
      const p = r.tutor;
      const me = state.user && state.user.id === p.id;
      view().innerHTML = `
        <a href="#/browse">← ${esc(t('browse_lessons'))}</a>
        <div class="card profile" style="margin-top:10px">
          ${avatar(p.id, p.has_photo, p.name, 84)}
          <h1>${esc(p.name)}</h1>
          <p class="muted">@${esc(p.username)}${p.city ? ' · 📍 ' + esc(cityLabel(p.city, p.country)) : ''}</p>
          <div class="meta center"><span class="tag ok">✔ ${esc(t('pi_verified'))}</span><span class="tag">${esc(p.lessons_taught)} ${esc(t('lessons_taught'))}</span>
            ${p.review_count ? `<span class="tag"><span class="stars">${stars(p.rating)}</span> ${esc(p.rating)} (${esc(p.review_count)})</span>` : ''}</div>
          <p class="muted">${esc(t('member_since'))} ${esc(fmtDate(p.member_since))}</p>
          ${p.bio ? `<p style="white-space:pre-wrap;text-align:left"><b>${esc(t('about_teacher'))}</b><br>${esc(p.bio)}</p>` : ''}
          ${p.skills ? `<p style="text-align:left"><b>${esc(t('skills'))}</b><br>${p.skills.split(',').map((s) => s.trim()).filter(Boolean).map((s) => `<span class="tag grey">${esc(s)}</span>`).join(' ')}</p>` : ''}
          ${me ? `<a class="btn small alt" href="#/profile">${esc(t('edit_profile'))}</a>`
            : `<button class="btn small ${r.favorite ? '' : 'alt'}" data-action="toggle-fav" data-id="${esc(p.id)}">${esc(r.favorite ? t('saved_teacher') : t('save_teacher'))}</button>`}
        </div>
        <h2>${esc(t('teacher_lessons'))}</h2>
        ${r.lessons.length ? r.lessons.map(lessonCard).join('') : `<p class="muted">${esc(t('no_lessons'))}</p>`}
        <h2>${esc(t('reviews'))}</h2>
        ${r.reviews.length ? r.reviews.map((v) => `<div class="review"><span class="stars">${stars(v.rating)}</span> <b>${esc(v.learner)}</b> <span class="muted">· ${esc(v.title)} · ${esc(fmtDate(v.created_at))}</span>${v.comment ? `<p>${esc(v.comment)}</p>` : ''}</div>`).join('') : `<p class="muted">${esc(t('no_reviews'))}</p>`}`;
    } catch (e) { if (my !== state.rid) return; if (e.status === 404) view().innerHTML = emptyBlock(t('err_lesson_unavailable')); else failed(); }
  }

  function pageTeach() {
    if (!state.user) return needSignIn();
    view().innerHTML = `
      <h1>${esc(t('teach_title'))}</h1>
      <form class="card" data-form="lesson">
        <label for="f-title">${esc(t('title'))}</label><input id="f-title" name="title" required minlength="3" maxlength="80" placeholder="${esc(t('title_ph'))}">
        <label for="f-desc">${esc(t('description'))}</label><textarea id="f-desc" name="description" required minlength="10" maxlength="1500" placeholder="${esc(t('desc_ph'))}"></textarea>
        <div class="row2">
          <div><label for="f-cat">${esc(t('category'))}</label><select id="f-cat" name="category">${catOptions('Languages')}</select></div>
          <div><label for="f-level">${esc(t('level'))}</label><select id="f-level" name="level">${['all', 'beginner', 'intermediate', 'advanced'].map((v) => `<option value="${v}">${esc(t('level_' + v))}</option>`).join('')}</select></div>
        </div>
        <div class="row2">
          <div><label for="f-mode">${esc(t('format'))}</label><select id="f-mode" name="mode">${modeOptions('online')}</select></div>
          <div><label for="f-lang">${esc(t('language'))}</label><input id="f-lang" name="language" value="${state.lang === 'fr' ? 'Français' : 'English'}" maxlength="40"></div>
        </div>
        <div class="row2">
          <div><label for="f-city">${esc(t('city'))}</label><select id="f-city" name="city_id">${cityOptions((state.user && state.user.city_id) || '', '—')}</select></div>
          <div><label for="f-loc">${esc(t('location'))}</label><input id="f-loc" name="location" maxlength="80"></div>
        </div>
        <p class="hint">${esc(t('why4_d'))}</p>
        <div class="row2">
          <div><label for="f-price">${esc(t('price'))}</label><input id="f-price" name="price_pi" type="number" inputmode="decimal" step="0.01" min="0.01" max="10000" required></div>
          <div><label for="f-dur">${esc(t('duration'))}</label><input id="f-dur" name="duration_min" type="number" inputmode="numeric" step="5" min="15" max="600" value="60" required></div>
        </div>
        <button class="btn block" style="margin-top:14px" type="submit">${esc(t('publish'))}</button>
      </form>`;
  }

  // ---- Booking sheet: pick a free slot, then reserve and pay
  async function openBook(lessonId) {
    const l = state.currentLesson;
    if (!l || l.id !== lessonId) return;
    state.book = { lesson: l, slots: null, day: null, start: null };
    openModal(`<div class="skeleton"></div>`);
    try {
      const r = await api(`/lessons/${encodeURIComponent(lessonId)}/slots`);
      state.book.slots = r.slots;
      state.book.day = r.slots.length ? localDayKey(r.slots[0].starts_at) : null;
      renderBook();
    } catch (e) { closeModal(); toast(errText(e), true); }
  }
  function renderBook() {
    const b = state.book; if (!b) return;
    const days = []; const seen = new Set();
    for (const s of b.slots) { const k = localDayKey(s.starts_at); if (!seen.has(k)) { seen.add(k); days.push({ k, d: s.starts_at }); } }
    const times = b.slots.filter((s) => localDayKey(s.starts_at) === b.day);
    openModal(`<h2>${esc(b.lesson.title)}</h2>
      <h3>${esc(t('choose_slot'))}</h3>
      ${b.slots.length ? `
        <div class="days">${days.map((d) => `<button type="button" class="chip ${d.k === b.day ? 'on' : ''}" data-action="pick-day" data-day="${esc(d.k)}">${esc(fmtDay(d.d))}</button>`).join('')}</div>
        <div class="times">${times.map((s) => `<button type="button" class="chip ${s.starts_at === b.start ? 'on' : ''}" data-action="pick-slot" data-start="${esc(s.starts_at)}">${esc(fmtTime(s.starts_at))}</button>`).join('')}</div>
        <p class="hint">${esc(t('times_local'))}</p>` : `<p class="muted">${esc(t('no_slots'))}</p>`}
      <label for="b-note">${esc(t('note_label'))}</label><textarea id="b-note" maxlength="300" placeholder="${esc(t('note_ph'))}">${esc(b.note || '')}</textarea>
      <div class="sum"><span>${esc(t('total'))}</span><span class="price">${esc(fmtPrice(b.lesson.price_pi))}</span></div>
      ${b.start ? `<p class="hint">📅 ${esc(t('selected_slot'))}: <b>${esc(fmtWhen(b.start))}</b></p>` : ''}
      <p class="hint">${esc(t('hold_note'))} ${esc(t('secure_note'))}</p>
      <button class="btn block warm" data-action="confirm-book" ${b.start ? '' : 'disabled'}>${esc(t('reserve_pay'))}</button>
      <button class="btn block alt" style="margin-top:8px" data-action="close-modal">${esc(t('close'))}</button>`);
  }

  // ---- Learning: current bookings, stats, favorites, history
  async function pageLearning() {
    const my = state.rid;
    if (!state.user) return needSignIn();
    loading();
    try {
      const [cur, his, fav] = await Promise.all([api('/my/bookings'), api('/my/history'), api('/my/favorites')]);
      if (my !== state.rid) return;
      const active = cur.bookings.filter((b) => ['pending', 'paid', 'confirmed', 'disputed'].includes(b.status));
      const tt = his.totals;
      view().innerHTML = `<h1>${esc(t('learning_title'))}</h1>
        <div class="stats">
          <div class="stat"><b>${esc(fmtPrice(tt.spent_pi))}</b><span>${esc(t('spent'))}</span></div>
          <div class="stat"><b>${esc(tt.lessons_done)}</b><span>${esc(t('lessons_done'))}</span></div>
          <div class="stat"><b>${esc(tt.lessons_upcoming)}</b><span>${esc(t('upcoming'))}</span></div>
          <div class="stat"><b>${esc(tt.reviews)}</b><span>${esc(t('reviews_given'))}</span></div>
        </div>
        <div class="section-head"><h2>${esc(t('active_bookings'))}</h2></div>
        ${active.length ? active.map((b) => bookingCard(b, 'learner')).join('') : emptyBlock(t('no_bookings'), `<a class="btn" href="#/browse">${esc(t('browse_lessons'))}</a>`)}
        <div class="section-head"><h2>${esc(t('favorites'))}</h2></div>
        ${fav.tutors.length ? `<div class="favs">${fav.tutors.map((f) => `<a class="fav" href="#/tutor/${esc(f.id)}">${avatar(f.id, f.has_photo, f.name, 52)}<span>${esc(f.name)}</span></a>`).join('')}</div>` : `<p class="muted">${esc(t('no_favorites'))}</p>`}
        <div class="section-head"><h2>${esc(t('history_title'))}</h2></div>
        ${his.history.length ? his.history.map((b) => `<a class="card" href="#/booking/${esc(b.id)}">
            <div class="lesson-top"><h3>${esc(b.title)}</h3><div class="price">${esc(fmtPrice(b.price_pi))}</div></div>
            <div class="meta"><span>📅 ${esc(fmtDate(b.starts_at))}</span><span>${esc(t('by'))} ${esc(b.tutor)}</span>${b.rating ? `<span class="stars">${stars(b.rating)}</span>` : ''}</div>
            <div class="meta">${statusTags(b)}</div></a>`).join('') : `<p class="muted">${esc(t('no_history'))}</p>`}`;
    } catch { if (my === state.rid) failed(); }
  }

  // ---- One booking: tracker, meeting details, timeline and every allowed action
  async function pageBooking(id) {
    const my = state.rid;
    if (!state.user) return needSignIn();
    loading();
    try {
      const r = await api('/bookings/' + encodeURIComponent(id));
      if (my !== state.rid) return;
      const b = r.booking; const role = r.role; const isL = role === 'learner';
      const startsPast = new Date(b.starts_at).getTime() <= Date.now();
      const policyNote = b.status === 'paid' ? `<p class="hint">${esc(t('hours_left'))}</p>` : '';
      const acts = [];
      if (isL && b.status === 'pending') acts.push(`<button class="btn small warm" data-action="pay-booking" data-id="${esc(b.id)}" data-title="${esc(b.title)}" data-price="${esc(b.price_pi)}">${esc(t('pay_now'))}</button>`);
      if (isL && ['pending', 'paid', 'confirmed'].includes(b.status)) acts.push(`<button class="btn small danger" data-action="cancel-booking" data-id="${esc(b.id)}" data-status="${esc(b.status)}" data-start="${esc(b.starts_at)}">${esc(t('cancel'))}</button>`);
      if (isL && b.status === 'confirmed' && startsPast) acts.push(`<button class="btn small" data-action="complete-booking" data-id="${esc(b.id)}">${esc(t('confirm_done'))}</button>`);
      if (isL && b.status === 'completed' && !b.reviewed) acts.push(`<button class="btn small alt" data-action="open-review" data-id="${esc(b.id)}">${esc(t('leave_review'))}</button>`);
      if ((b.status === 'confirmed' && startsPast) || (b.status === 'completed' && b.payout_status === 'pending')) acts.push(`<button class="btn small danger" data-action="open-dispute" data-id="${esc(b.id)}">${esc(t('report_problem'))}</button>`);
      if (!isL && b.status === 'confirmed') acts.push(`<button class="btn small danger" data-action="decline-booking" data-id="${esc(b.id)}">${esc(t('teacher_cancel'))}</button>`);
      view().innerHTML = `
        <a href="${isL ? '#/learning' : '#/teaching'}">←</a>
        <div class="card" style="margin-top:10px">
          <div class="lesson-top"><h1>${esc(b.title)}</h1><div class="price">${esc(fmtPrice(b.price_pi))}</div></div>
          <div class="meta"><span>📅 ${esc(fmtWhen(b.starts_at))}</span><span>${esc(b.duration_min)} ${esc(t('min'))}</span><span>${esc(modeName(b.mode))}${b.city ? ' · ' + esc(b.city) : ''}</span></div>
          <div class="meta"><span>${isL ? esc(t('teacher')) + ': <a href="#/tutor/' + esc(b.tutor_id) + '">' + esc(b.tutor) + '</a>' : esc(t('learner')) + ': ' + esc(b.learner)}</span></div>
          <div class="meta">${statusTags(b)}</div>
          ${tracker(b)}${policyNote}
          ${b.refund_pi > 0 ? `<p class="hint">${esc(t('refund_of'))}: <b>${esc(fmtPrice(b.refund_pi))}</b> (${esc(t(b.refund_status === 'paid' ? 'refund_done' : 'refund_pending'))})</p>` : ''}
          ${b.status === 'cancelled' && b.payout_pi > 0 ? `<p class="hint">${esc(t('teacher_share'))}: <b>${esc(fmtPrice(b.payout_pi))}</b></p>` : ''}
          ${b.note ? `<p class="muted">“${esc(b.note)}”</p>` : ''}
          ${b.meeting_info ? `<div class="private"><b>🔒 ${esc(t('meeting_info'))}</b><p style="white-space:pre-wrap;margin:6px 0">${esc(b.meeting_info)}</p><p class="hint">${esc(t('meeting_private'))}</p></div>` : ''}
          ${!isL && b.status === 'paid' ? `<label for="m-info">${esc(t('meeting_info'))}</label><textarea id="m-info" maxlength="300" placeholder="${esc(t('meeting_ph'))}"></textarea>
            <div class="actions"><button class="btn small" data-action="accept-booking" data-id="${esc(b.id)}">${esc(t('accept_lesson'))}</button>
            <button class="btn small danger" data-action="decline-booking" data-id="${esc(b.id)}">${esc(t('decline'))}</button></div>` : ''}
          <div class="actions">${acts.join('')}</div>
        </div>
        ${r.dispute ? `<div class="card"><b>⚠ ${esc(t('st_disputed'))}</b><p style="white-space:pre-wrap">${esc(r.dispute.reason)}</p>${r.dispute.admin_note ? `<p class="muted">${esc(r.dispute.admin_note)}</p>` : ''}</div>` : ''}
        <div class="card"><b>${esc(t('timeline'))}</b>
          <ul class="timeline">${r.events.map((e) => `<li><span class="muted">${esc(fmtDay(e.created_at))} ${esc(fmtTime(e.created_at))}</span> ${esc(window.LL_EVENT_TEXT ? window.LL_EVENT_TEXT(state.lang, e) : (e.detail || e.kind))}</li>`).join('')}</ul></div>
        <p class="hint">${esc(t('manual_note'))}</p>`;
    } catch (e) { if (my !== state.rid) return; if (e.status === 404) view().innerHTML = emptyBlock(t('err_forbidden')); else failed(); }
  }

  const toHM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const fromHM = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const dayName = (d) => new Date(2024, 0, 7 + d).toLocaleDateString(state.lang, { weekday: 'long' });

  async function pageTeaching() {
    const my = state.rid;
    if (!state.user) return needSignIn();
    loading();
    try {
      const [ls, sales, av] = await Promise.all([api('/my/lessons'), api('/my/sales'), api('/my/availability')]);
      if (my !== state.rid) return;
      const tt = sales.totals;
      const byDay = {}; av.rules.forEach((r) => { if (!byDay[r.weekday]) byDay[r.weekday] = r; });
      const needs = sales.sales.filter((s) => s.status === 'paid');
      view().innerHTML = `
        <h1>${esc(t('teaching_title'))}</h1>
        <div class="stats">
          <div class="stat"><b>${esc(fmtPrice(tt.earned))}</b><span>${esc(t('earned'))}</span></div>
          <div class="stat"><b>${esc(fmtPrice(tt.in_progress))}</b><span>${esc(t('in_progress'))}</span></div>
          <div class="stat"><b>${esc(fmtPrice(tt.awaiting_payout))}</b><span>${esc(t('awaiting_payout'))}</span></div>
          <div class="stat"><b>${esc(fmtPrice(tt.paid_out))}</b><span>${esc(t('paid_out'))}</span></div>
        </div>
        <p class="hint">${esc(t('manual_note'))}</p>
        <div class="actions"><a class="btn small alt" href="#/profile">${esc(t('edit_profile'))}</a><a class="btn small alt" href="#/tutor/${esc(state.user.id)}">${esc(t('view_profile'))}</a></div>
        ${needs.length ? `<div class="section-head"><h2>⏳ ${esc(t('st_paid'))}</h2></div>${needs.map((s) => bookingCard(s, 'tutor')).join('')}` : ''}
        <div class="section-head"><h2>${esc(t('availability_title'))}</h2></div>
        <form class="card" data-form="availability"><p class="hint" style="margin-top:0">${esc(t('avail_hint'))}</p>
          ${[1, 2, 3, 4, 5, 6, 0].map((d) => { const r = byDay[d]; return `<div class="avrow"><label class="check"><input type="checkbox" name="on${d}"${r ? ' checked' : ''}> ${esc(dayName(d))}</label>
            <input type="time" name="from${d}" value="${r ? toHM(r.start_min) : '08:00'}" aria-label="${esc(t('from'))}"><input type="time" name="to${d}" value="${r ? toHM(r.end_min === 1440 ? 1439 : r.end_min) : '17:00'}" aria-label="${esc(t('to'))}"></div>`; }).join('')}
          <button class="btn block" style="margin-top:10px" type="submit">${esc(t('save_avail'))}</button></form>
        <div class="section-head"><h2>${esc(t('my_lessons'))}</h2><a href="#/teach">${esc(t('create_lesson'))}</a></div>
        ${ls.lessons.length ? ls.lessons.map((l) => `<div class="card">
            <div class="lesson-top"><h3><a href="#/lesson/${esc(l.id)}">${esc(l.title)}</a></h3><div class="price">${esc(fmtPrice(l.price_pi))}</div></div>
            <div class="meta"><span>${esc(l.sales)} ${esc(t('sold'))}</span>${l.city ? `<span>📍 ${esc(l.city)}</span>` : ''}${l.active ? '' : `<span class="tag grey">${esc(t('hidden'))}</span>`}</div>
            <div class="actions"><button class="btn small alt" data-action="toggle-lesson" data-id="${esc(l.id)}" data-active="${l.active ? '1' : '0'}">${esc(l.active ? t('hide') : t('show'))}</button></div>
          </div>`).join('') : emptyBlock(t('no_my_lessons'), `<a class="btn" href="#/teach">${esc(t('create_lesson'))}</a>`)}
        <div class="section-head"><h2>${esc(t('sales'))}</h2></div>
        ${sales.sales.length ? sales.sales.map((s) => bookingCard(s, 'tutor')).join('') : `<p class="muted">${esc(t('no_sales'))}</p>`}`;
    } catch { if (my === state.rid) failed(); }
  }

  function requestCard(r) {
    const mine = state.user && state.user.username === r.author;
    return `<div class="card"><div class="lesson-top"><h3>${esc(r.title)}</h3>${r.budget_pi ? `<div class="price">${esc(fmtPrice(r.budget_pi))}</div>` : ''}</div>
      <div class="meta"><span class="tag">${esc(catName(r.category))}</span><span>${esc(t('requested_by'))} @${esc(r.author)}</span><span>${esc(fmtDate(r.created_at))}</span></div>
      ${r.description ? `<p style="margin-top:8px;white-space:pre-wrap">${esc(r.description)}</p>` : ''}
      <div class="actions">${mine ? `<button class="btn small danger" data-action="close-request" data-id="${esc(r.id)}">${esc(t('close_request'))}</button>`
        : `<a class="btn small alt" href="#/teach">${esc(t('offer_lesson'))}</a>`}</div></div>`;
  }

  async function pageRequests() {
    const my = state.rid;
    loading();
    try {
      const r = await api('/requests');
      if (my !== state.rid) return;
      view().innerHTML = `
        <h1>${esc(t('requests_title'))}</h1><p class="muted">${esc(t('requests_intro'))}</p>
        <form class="card" data-form="request">
          <h3>${esc(t('post_request'))}</h3>
          <input name="title" required minlength="3" maxlength="80" placeholder="${esc(t('req_title_ph'))}" aria-label="${esc(t('title'))}">
          <textarea name="description" maxlength="800" placeholder="${esc(t('req_desc_ph'))}" aria-label="${esc(t('description'))}"></textarea>
          <div class="row2"><select name="category" aria-label="${esc(t('category'))}">${catOptions('Other')}</select>
            <input name="budget_pi" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="${esc(t('budget'))}" aria-label="${esc(t('budget'))}"></div>
          <button class="btn block" style="margin-top:10px" type="submit">${esc(t('post_request'))}</button>
        </form>
        ${r.requests.length ? r.requests.map(requestCard).join('') : emptyBlock(t('no_requests'))}`;
    } catch { if (my === state.rid) failed(); }
  }

  function pageProfile() {
    if (!state.user) return needSignIn();
    const u = state.user;
    state.profilePhoto = undefined;
    view().innerHTML = `<h1>${esc(t('profile_title'))}</h1>
      <form class="card" data-form="profile">
        <div class="photo-edit">${avatar(u.id, u.has_photo, u.display_name || u.username, 84)}
          <div><label class="btn small alt" for="p-file">${esc(t('change_photo'))}</label><input id="p-file" type="file" accept="image/*" hidden>
          <button type="button" class="btn small danger" data-action="remove-photo">${esc(t('remove_photo'))}</button></div></div>
        <label for="p-name">${esc(t('display_name'))}</label><input id="p-name" name="display_name" maxlength="40" value="${esc(u.display_name || '')}" placeholder="@${esc(u.username)}">
        <label for="p-city">${esc(t('city'))}</label><select id="p-city" name="city_id">${cityOptions(u.city_id || '', '—')}</select>
        <label for="p-skills">${esc(t('skills_label'))}</label><input id="p-skills" name="skills" maxlength="200" value="${esc(u.skills || '')}">
        <label for="p-bio">${esc(t('bio'))}</label><textarea id="p-bio" name="bio" maxlength="600">${esc(u.bio || '')}</textarea>
        <p class="hint">${esc(t('profile_hint'))}</p>
        <button class="btn block" style="margin-top:12px" type="submit">${esc(t('save'))}</button>
      </form>`;
  }

  function pageMe() {
    view().innerHTML = `
      <h1>${esc(t('me_title'))}</h1>
      <div class="card">
        ${state.user ? `<div class="who">${avatar(state.user.id, state.user.has_photo, state.user.display_name || state.user.username, 44)}<p>${esc(t('signed_as'))} <b>@${esc(state.user.username)}</b></p></div>
          <div class="actions"><a class="btn small" href="#/profile">${esc(t('edit_profile'))}</a><a class="btn small" href="#/teaching">${esc(t('teaching_title'))}</a><a class="btn small alt" href="#/learning">${esc(t('learning_title'))}</a>
            ${state.user.admin ? `<a class="btn small alt" href="#/admin">${esc(t('admin'))}</a>` : ''}</div>`
          : `<p>${esc(t('members_only'))}</p><button class="btn" data-action="sign-in">${esc(t('sign_in'))}</button>`}
      </div>
      <div class="card"><label>${esc(t('language_label'))}</label>
        <div class="actions"><button class="chip ${state.lang === 'en' ? 'on' : ''}" data-action="set-lang" data-lang="en">English</button><button class="chip ${state.lang === 'fr' ? 'on' : ''}" data-action="set-lang" data-lang="fr">Français</button></div></div>
      <div class="card"><p><a href="#/about">${esc(t('about'))}</a></p><p><a href="/privacy.html">${esc(t('privacy'))}</a></p><p><a href="/terms.html">${esc(t('terms'))}</a></p></div>
      ${state.user ? `<div class="actions"><button class="btn small alt" data-action="sign-out">${esc(t('sign_out'))}</button><button class="btn small danger" data-action="delete-account">${esc(t('delete_account'))}</button></div>` : ''}`;
  }

  function pageAbout() {
    view().innerHTML = `<h1>${esc(t('about_title'))}</h1><div class="card"><p>${esc(t('about_p1'))}</p><p>${esc(t('about_p2'))}</p>
      <p>${esc(t('manual_note'))}</p><p><b>${esc(t('policy_title'))}</b><br>${esc(t('policy_text'))}</p>
      <p><a href="/privacy.html">${esc(t('privacy'))}</a> · <a href="/terms.html">${esc(t('terms'))}</a></p></div>`;
  }

  async function pageAdmin() {
    const my = state.rid;
    if (!state.user || !state.user.admin) return needSignIn();
    loading();
    try {
      const r = await api('/admin/queue');
      if (my !== state.rid) return;
      const row = (p, kind) => `<div class="card">
          <div class="lesson-top"><h3>${esc(p.title)}</h3><div class="price">${esc(fmtPrice(p.amount))}</div></div>
          <div class="meta"><span>${esc(t('sent_to'))} <b>@${esc(kind === 'payout' ? p.tutor : p.learner)}</b></span><span>${esc(fmtDate(p.starts_at))}</span>${p.cancel_reason ? `<span class="tag grey">${esc(p.cancel_reason)}</span>` : ''}</div>
          <input data-txid="${esc(p.id)}" placeholder="${esc(t('txid_ph'))}" style="margin-top:8px">
          <div class="actions"><button class="btn small" data-action="${kind === 'payout' ? 'payout-paid' : 'refund-paid'}" data-id="${esc(p.id)}">${esc(t('mark_paid'))}</button></div></div>`;
      view().innerHTML = `<h1>${esc(t('queue_title'))}</h1>
        <div class="section-head"><h2>${esc(t('disputes_open'))} (${r.disputes.length})</h2></div>
        ${r.disputes.length ? r.disputes.map((d) => `<div class="card"><div class="lesson-top"><h3>${esc(d.title)}</h3><div class="price">${esc(fmtPrice(d.price_pi))}</div></div>
          <div class="meta"><span>${esc(t('teacher'))}: @${esc(d.tutor)}</span><span>${esc(t('learner'))}: @${esc(d.learner)}</span><span>${esc(t('opened_by'))} @${esc(d.opened_by)}</span></div>
          <p style="white-space:pre-wrap">${esc(d.reason)}</p>
          <input data-note="${esc(d.dispute_id)}" placeholder="${esc(t('note_ph'))}">
          <div class="actions"><button class="btn small" data-action="resolve-dispute" data-id="${esc(d.dispute_id)}" data-outcome="refund">${esc(t('resolve_refund'))}</button>
          <button class="btn small alt" data-action="resolve-dispute" data-id="${esc(d.dispute_id)}" data-outcome="pay_tutor">${esc(t('resolve_pay'))}</button></div></div>`).join('') : `<p class="muted">${esc(t('no_queue'))}</p>`}
        <div class="section-head"><h2>${esc(t('payouts_due'))} (${r.payouts.length})</h2></div>
        ${r.payouts.length ? r.payouts.map((p) => row(p, 'payout')).join('') : `<p class="muted">${esc(t('no_queue'))}</p>`}
        <div class="section-head"><h2>${esc(t('refunds_due'))} (${r.refunds.length})</h2></div>
        ${r.refunds.length ? r.refunds.map((p) => row(p, 'refund')).join('') : `<p class="muted">${esc(t('no_queue'))}</p>`}`;
    } catch { if (my === state.rid) failed(); }
  }

  // ---------------------------------------------------------------- router
  const routes = [
    [/^#\/?$/, () => pageHome(), 'home'],
    [/^#\/browse(?:\?(.*))?$/, (m) => pageBrowse(m[1]), 'browse'],
    [/^#\/lesson\/([0-9a-f-]{36})$/i, (m) => pageLesson(m[1]), 'browse'],
    [/^#\/tutor\/([0-9a-f-]{36})$/i, (m) => pageTutor(m[1]), 'browse'],
    [/^#\/booking\/([0-9a-f-]{36})$/i, (m) => pageBooking(m[1]), 'learning'],
    [/^#\/teach$/, () => pageTeach(), 'teach'],
    [/^#\/learning$/, () => pageLearning(), 'learning'],
    [/^#\/teaching$/, () => pageTeaching(), 'me'],
    [/^#\/profile$/, () => pageProfile(), 'me'],
    [/^#\/requests$/, () => pageRequests(), 'browse'],
    [/^#\/me$/, () => pageMe(), 'me'],
    [/^#\/about$/, () => pageAbout(), 'me'],
    [/^#\/admin$/, () => pageAdmin(), 'me'],
  ];
  function route() {
    state.rid += 1;
    const h = location.hash || '#/';
    let tab = 'home';
    for (const [re, fn, tb] of routes) {
      const m = re.exec(h);
      if (m) { tab = tb; fn(m); break; }
    }
    document.querySelectorAll('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- actions & forms
  const idUrl = (el, tail) => `/bookings/${encodeURIComponent(el.dataset.id)}/${tail}`;
  const refresh = () => route();
  const actions = {
    'sign-in': () => signIn(),
    'sign-out': () => { signOutLocal(); toast('OK'); pageMe(); },
    'go-me': () => { location.hash = '#/me'; },
    'set-lang': (el) => setLang(el.dataset.lang),
    'reload': () => route(),
    'close-modal': () => closeModal(),
    'open-book': (el) => {
      if (!state.user) { toast(t('signin_needed'), true); return signIn(); }
      return openBook(el.dataset.id);
    },
    'pick-day': (el) => { if (state.book) { state.book.day = el.dataset.day; state.book.start = null; state.book.note = ($('#b-note') || {}).value || ''; renderBook(); } },
    'pick-slot': (el) => { if (state.book) { state.book.start = el.dataset.start; state.book.note = ($('#b-note') || {}).value || ''; renderBook(); } },
    'confirm-book': async (el) => {
      const b = state.book; if (!b || !b.start) return;
      el.disabled = true;
      try {
        const note = ($('#b-note') || {}).value || '';
        const r = await api('/bookings', { method: 'POST', body: { lessonId: b.lesson.id, startsAt: b.start, note } });
        startPayment(r.booking, b.lesson.title);
      } catch (e) {
        toast(errText(e), true);
        if (e.code === 'slot_unavailable') openBook(b.lesson.id);
      } finally { el.disabled = false; }
    },
    'pay-booking': (el) => startPayment({ id: el.dataset.id, price_pi: Number(el.dataset.price) }, el.dataset.title),
    'cancel-booking': async (el) => {
      const s = el.dataset.status;
      const late = s === 'confirmed' && new Date(el.dataset.start).getTime() - Date.now() < 24 * 3600_000;
      if (!confirm(t(s === 'pending' ? 'cancel_q_unpaid' : late ? 'cancel_q_half' : 'cancel_q_full'))) return;
      try {
        const r = await api(idUrl(el, 'cancel'), { method: 'POST' });
        toast(r.refund_pi > 0 ? `${t('cancelled_refund')} ${fmtPrice(r.refund_pi)}` : t('cancelled_ok')); refresh();
      } catch (e) { toast(errText(e), true); }
    },
    'accept-booking': async (el) => {
      try { await api(idUrl(el, 'confirm'), { method: 'POST', body: { meetingInfo: ($('#m-info') || {}).value || '' } }); toast(t('accept_ok')); refresh(); } catch (e) { toast(errText(e), true); }
    },
    'decline-booking': async (el) => {
      if (!confirm(t('teacher_cancel_q'))) return;
      try { await api(idUrl(el, 'decline'), { method: 'POST' }); toast(t('declined_ok')); refresh(); } catch (e) { toast(errText(e), true); }
    },
    'complete-booking': async (el) => {
      if (!confirm(t('confirm_done_q'))) return;
      try { await api(idUrl(el, 'complete'), { method: 'POST' }); toast(t('done_ok')); refresh(); } catch (e) { toast(errText(e), true); }
    },
    'open-dispute': (el) => {
      openModal(`<h2>${esc(t('report_problem'))}</h2>
        <textarea id="d-reason" maxlength="800" placeholder="${esc(t('dispute_ph'))}"></textarea>
        <button class="btn block" style="margin-top:10px" data-action="send-dispute" data-id="${esc(el.dataset.id)}">${esc(t('send'))}</button>
        <button class="btn block alt" style="margin-top:8px" data-action="close-modal">${esc(t('close'))}</button>`);
    },
    'send-dispute': async (el) => {
      el.disabled = true;
      try { await api(idUrl(el, 'dispute'), { method: 'POST', body: { reason: ($('#d-reason') || {}).value || '' } }); closeModal(); toast(t('dispute_sent')); refresh(); } catch (e) { toast(errText(e), true); el.disabled = false; }
    },
    'open-review': (el) => {
      state.reviewRating = 5;
      openModal(`<h2>${esc(t('rate_title'))}</h2>
        <div class="rate" id="rate">${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="on" data-action="set-rating" data-n="${n}" aria-label="${n}">★</button>`).join('')}</div>
        <textarea id="r-comment" maxlength="600" placeholder="${esc(t('comment_ph'))}"></textarea>
        <button class="btn block" style="margin-top:10px" data-action="send-review" data-id="${esc(el.dataset.id)}">${esc(t('send'))}</button>
        <button class="btn block alt" style="margin-top:8px" data-action="close-modal">${esc(t('close'))}</button>`);
    },
    'set-rating': (el) => {
      state.reviewRating = Number(el.dataset.n);
      document.querySelectorAll('#rate button').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) <= state.reviewRating));
    },
    'send-review': async (el) => {
      el.disabled = true;
      try {
        await api('/reviews', { method: 'POST', body: { bookingId: el.dataset.id, rating: state.reviewRating, comment: ($('#r-comment') || {}).value || '' } });
        closeModal(); toast(t('thanks_review')); refresh();
      } catch (e) { toast(errText(e), true); el.disabled = false; }
    },
    'toggle-fav': async (el) => {
      if (!state.user) { toast(t('signin_needed'), true); return signIn(); }
      try { await api('/favorites/' + encodeURIComponent(el.dataset.id), { method: 'POST' }); refresh(); } catch (e) { toast(errText(e), true); }
    },
    'toggle-lesson': async (el) => {
      try { await api('/lessons/' + encodeURIComponent(el.dataset.id), { method: 'PATCH', body: { active: el.dataset.active !== '1' } }); toast(t('hidden_ok')); pageTeaching(); } catch (e) { toast(errText(e), true); }
    },
    'close-request': async (el) => {
      try { await api(`/requests/${encodeURIComponent(el.dataset.id)}/close`, { method: 'POST' }); pageRequests(); } catch (e) { toast(errText(e), true); }
    },
    'remove-photo': () => { state.profilePhoto = null; const a = $('.photo-edit .avatar'); if (a) a.outerHTML = avatar(null, false, '?', 84); },
    'payout-paid': async (el) => adminMark(el, 'payout-paid'),
    'refund-paid': async (el) => adminMark(el, 'refund-paid'),
    'resolve-dispute': async (el) => {
      const input = document.querySelector(`[data-note="${CSS.escape(el.dataset.id)}"]`);
      try { await api(`/admin/disputes/${encodeURIComponent(el.dataset.id)}/resolve`, { method: 'POST', body: { outcome: el.dataset.outcome, note: input ? input.value.trim() : '' } }); toast(t('marked')); pageAdmin(); } catch (e) { toast(errText(e), true); }
    },
    'delete-account': async () => {
      if (!confirm(t('delete_confirm'))) return;
      try { await api('/me', { method: 'DELETE' }); signOutLocal(); toast(t('deleted')); location.hash = '#/'; } catch (e) { toast(errText(e), true); }
    },
  };
  async function adminMark(el, tail) {
    const input = document.querySelector(`[data-txid="${CSS.escape(el.dataset.id)}"]`);
    try { await api(`/admin/bookings/${encodeURIComponent(el.dataset.id)}/${tail}`, { method: 'POST', body: { txid: input ? input.value.trim() : '' } }); toast(t('marked')); pageAdmin(); } catch (e) { toast(errText(e), true); }
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (el && actions[el.dataset.action]) { ev.preventDefault(); actions[el.dataset.action](el); return; }
    if (ev.target.id === 'modal') closeModal();
  });

  // Resize a chosen photo to a small square JPEG so it stays light and private (no EXIF, no location data).
  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const s = 192; const c = document.createElement('canvas'); c.width = s; c.height = s;
        const side = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, s, s);
        URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('photo')); };
      img.src = url;
    });
  }

  document.addEventListener('submit', async (ev) => {
    const form = ev.target.closest('[data-form]'); if (!form) return;
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const kind = form.dataset.form;
    if (kind === 'filter') {
      const qs = new URLSearchParams(); Object.entries(data).forEach(([k, v]) => { if (v) qs.set(k, v); });
      if (!data.city) { qs.delete('radius'); qs.delete('online'); }
      location.hash = '#/browse' + (qs.toString() ? '?' + qs.toString() : ''); return;
    }
    if (!state.user) { toast(t('signin_needed'), true); signIn(); return; }
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      if (kind === 'lesson') {
        data.price_pi = Number(data.price_pi); data.duration_min = Number(data.duration_min);
        const r = await api('/lessons', { method: 'POST', body: data });
        toast(t('published')); location.hash = '#/teaching';
        if (r.id) setTimeout(() => { if (location.hash === '#/teaching') toast(t('avail_hint')); }, 1200);
      } else if (kind === 'request') {
        await api('/requests', { method: 'POST', body: data });
        toast(t('request_posted')); pageRequests();
      } else if (kind === 'profile') {
        const body = { display_name: data.display_name || '', bio: data.bio || '', skills: data.skills || '', city_id: data.city_id || '' };
        if (state.profilePhoto !== undefined) body.photo = state.profilePhoto;
        await api('/me/profile', { method: 'PUT', body });
        state.user = await api('/me'); renderAuth(); toast(t('saved_ok')); location.hash = '#/tutor/' + state.user.id;
      } else if (kind === 'availability') {
        const rules = [];
        for (let d = 0; d < 7; d += 1) {
          if (data['on' + d]) rules.push({ weekday: d, start_min: fromHM(data['from' + d]), end_min: Math.max(fromHM(data['to' + d]), 1) });
        }
        await api('/my/availability', { method: 'PUT', body: { rules } });
        toast(t('avail_saved'));
      }
    } catch (e) { toast(errText(e), true); } finally { btn.disabled = false; }
  });

  // Live filtering: submit the search form when a select changes. Photo chooser reads the file.
  document.addEventListener('change', async (ev) => {
    const form = ev.target.closest('form[data-form="filter"]');
    if (form) { form.requestSubmit(); return; }
    if (ev.target.id === 'p-file' && ev.target.files && ev.target.files[0]) {
      try {
        state.profilePhoto = await readPhoto(ev.target.files[0]);
        const a = $('.photo-edit .avatar'); if (a) a.outerHTML = `<img class="avatar" width="84" height="84" src="${state.profilePhoto}" alt="">`;
      } catch { toast(t('err_photo_invalid'), true); }
    }
  });

  function setLang(l) {
    state.lang = l; store.set('ll_lang', l); document.documentElement.lang = l;
    applyStaticI18n(); renderAuth(); route();
  }
  function applyStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }

  window.addEventListener('hashchange', route);
  document.documentElement.lang = state.lang;
  applyStaticI18n(); renderAuth(); initPi();
  api('/config').then((c) => {
    if (c && c.categories) state.categories = c.categories;
    if (c && c.cities) state.cities = c.cities;
    state.policy = c && c.policy;
    if (c && c.network) { state.network = c.network; renderAuth(); }
  }).catch(() => {}).finally(() => { restoreSession().finally(route); });
})();
