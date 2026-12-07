'use strict';
/* Learning Local - single page app (no build step). All user text is escaped before it reaches the DOM. */
(function () {
  // ---------------------------------------------------------------- i18n
  const I18N = {
    en: {
      nav_home: 'Home', nav_browse: 'Browse', nav_teach: 'Teach', nav_learning: 'Learning', nav_me: 'Me',
      sign_in: 'Sign in with Pi', sign_in_short: 'Sign in', price_label: 'Price', sign_out: 'Sign out', signing_in: 'Signing in...',
      open_in_pi: 'Open this app in Pi Browser to sign in and use the app.',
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
      open_in_pi: 'Ouvrez cette application dans Pi Browser pour vous connecter et utiliser l\'application.',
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
      const auth = await window.Pi.authenticate(['username', 'payments'], onIncompletePaymentFound); // the payments permission is asked once, here, so a tap on Pay never waits for it
      const r = await api('/auth', { method: 'POST', body: { accessToken: auth.accessToken } });
      state.token = r.token; state.user = r.user; store.set('ll_token', r.token);
      try { window.LLAcademy && window.LLAcademy._pay && window.LLAcademy._pay.setPayAuthed(); } catch { /* the payment screen asks again if needed */ }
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


  // Status presentation shared by every booking view.
  const STATUS_CLASS = { paid: 'ok', confirmed: 'ok', completed: 'ok', refunded: 'grey', cancelled: 'grey', pending: 'warn', disputed: 'bad' };


  // ---------- Home hero: endless random slideshow ----------
  const HOME = {
    en: {
      hero_title: 'Learn anything, step by step, with your own AI teacher.',
      hero_text: 'Pick a course, pay once in Pi, and learn every day at the time you choose.',
      see_courses: 'Browse courses', see_plans: 'See the plans',
      stat_courses: 'Courses', stat_modules: 'Learning modules', stat_payment: 'One-time Pi payment', stat_plans: 'Learning plans', pop_title: 'Popular courses', pop_all: 'See all', pop_go: 'Start', ban_a: 'Learn today,', ban_b: 'succeed tomorrow!',
      plans_title: 'Choose your plan', plans_sub: 'One payment, made in full before you start. The same course is spread over the period you choose: the shorter, the denser.',
      w2: '2 weeks', m1: '1 month', m3: '3 months', popular: 'Popular',
      plan_intensive: 'Intensive', plan_steady: 'Steady', plan_relaxed: 'Relaxed',
      plan_intensive_d: 'Dense course, fast progress', plan_steady_d: 'Balanced pace with regular practice', plan_relaxed_d: 'Calm pace, more repetition',
      one_payment: 'one payment, no renewal', per_day: 'tutor messages per day', daily_reminder: 'Daily lesson reminder', choose_course: 'Choose a course',
      how_title: 'How it works',
      how1_t: 'Choose a course', how1_d: 'Pick a module and tell us your level, age and goal.',
      how2_t: 'Pick a plan', how2_d: '2 weeks, 1 month or 3 months, with its own price.',
      how3_t: 'Pay once in Pi', how3_d: 'One payment for the whole period, before you start.',
      how4_t: 'Learn every day', how4_d: 'Choose your daily hour. Your AI teacher is ready and reminds you.',
      modules_title: 'Our modules', modules_sub: 'Languages, technology, trades, school, health and more. Tap a module to see its courses.',
      why_title: 'Why Learning Local',
      why1_t: 'A teacher that follows you', why1_d: 'The AI teacher adapts to your level and pace, and remembers where you stopped.',
      why2_t: 'Simple payment in Pi', why2_d: 'One payment per course. No surprise charges.',
      why3_t: 'Learn from anywhere', why3_d: 'Everything happens inside the app, in English or French.',
      why4_t: 'Honest and safe', why4_d: 'The teacher is an AI and says so. You can report any answer that looks wrong.',
      ai_note: 'The teacher is an AI, not a human. It can make mistakes and gives no official diploma.',
    },
    fr: {
      hero_title: 'Apprenez tout, pas à pas, avec votre enseignant IA.',
      hero_text: 'Choisissez un cours, payez une fois en Pi et apprenez chaque jour à l\'heure que vous choisissez.',
      see_courses: 'Voir les cours', see_plans: 'Voir les formules',
      stat_courses: 'Cours', stat_modules: 'Modules d\'apprentissage', stat_payment: 'Paiement unique en Pi', stat_plans: 'Formules d\'apprentissage', pop_title: 'Nos cours populaires', pop_all: 'Voir tout', pop_go: 'Commencer', ban_a: 'Apprenez aujourd\'hui,', ban_b: 'réussissez demain !',
      plans_title: 'Choisissez votre formule', plans_sub: 'Un seul paiement, réglé en totalité avant de commencer. Le même cours est étalé sur la durée choisie : plus c\'est court, plus c\'est dense.',
      w2: '2 semaines', m1: '1 mois', m3: '3 mois', popular: 'Populaire',
      plan_intensive: 'Intensif', plan_steady: 'Régulier', plan_relaxed: 'Tranquille',
      plan_intensive_d: 'Cours dense, progression rapide', plan_steady_d: 'Rythme équilibré avec pratique régulière', plan_relaxed_d: 'Rythme calme, plus de répétition',
      one_payment: 'un seul paiement, sans renouvellement', per_day: 'messages au tuteur par jour', daily_reminder: 'Rappel de leçon chaque jour', choose_course: 'Choisir un cours',
      how_title: 'Comment ça marche',
      how1_t: 'Choisissez un cours', how1_d: 'Prenez un module et indiquez votre niveau, votre âge et votre objectif.',
      how2_t: 'Choisissez une formule', how2_d: '2 semaines, 1 mois ou 3 mois, chacune avec son prix.',
      how3_t: 'Payez une fois en Pi', how3_d: 'Un seul paiement pour toute la période, avant de commencer.',
      how4_t: 'Apprenez chaque jour', how4_d: 'Choisissez votre heure quotidienne. Votre enseignant IA est prêt et vous le rappelle.',
      modules_title: 'Nos modules', modules_sub: 'Langues, technologie, métiers, école, santé et plus. Touchez un module pour voir ses cours.',
      why_title: 'Pourquoi Learning Local',
      why1_t: 'Un enseignant qui vous suit', why1_d: 'L\'enseignant IA s\'adapte à votre niveau et à votre rythme, et se souvient où vous vous êtes arrêté.',
      why2_t: 'Paiement simple en Pi', why2_d: 'Un seul paiement par cours. Pas de frais surprise.',
      why3_t: 'Apprenez de partout', why3_d: 'Tout se passe dans l\'application, en français ou en anglais.',
      why4_t: 'Honnête et sûr', why4_d: 'L\'enseignant est une IA et le dit. Vous pouvez signaler toute réponse qui semble fausse.',
      ai_note: 'L\'enseignant est une IA, pas un humain. Il peut se tromper et ne délivre aucun diplôme officiel.',
    },
  };

  const HERO_IMAGES = ['/img/hero-1.jpg', '/img/hero-2.jpg', '/img/hero-3.jpg', '/img/hero-4.jpg', '/img/hero-5.jpg'];
  let heroTimer = null;
  function startHero() {
    if (heroTimer) { clearInterval(heroTimer); heroTimer = null; }
    const root = document.getElementById('hero');
    if (!root) return;
    const slides = [...root.querySelectorAll('.slide')];
    const dots = [...root.querySelectorAll('.hero-dots i')];
    slides.forEach((s, n) => { s.style.setProperty('--img', `url(${HERO_IMAGES[n]})`); });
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
  const POP = [['digital-literacy', '/img/pop-digital.jpg'], ['english-a1', '/img/pop-english.jpg'], ['office-skills', '/img/pop-office.jpg']];
  function popularSection(domains, tt) {
    const all = domains.reduce((a, d) => a.concat(d.courses), []);
    const cards = POP.map(([id, img]) => { const c = all.find((x) => x.id === id); return c ? `<a class="pop-card" href="#/academy/course/${esc(c.id)}"><img src="${img}" alt="" loading="lazy" width="206" height="118"><b>${esc(c.title[state.lang] || c.title.en)}</b><span class="pop-go">${esc(tt('pop_go'))} &#9656;</span></a>` : ''; }).join('');
    if (!cards) return '';
    return `<section class="pop"><div class="pop-head"><h2>${esc(tt('pop_title'))}</h2><a href="#/academy">${esc(tt('pop_all'))} &#8250;</a></div><div class="pop-grid">${cards}</div></section>`;
  }
  async function pageHome() {
    const my = state.rid;
    loading();
    let cat = window.__llCat || null;   // the catalogue rarely changes: show at once, refresh quietly
    if (!cat) { try { cat = await api('/academy/catalog'); window.__llCat = cat; } catch { /* the page still shows without prices */ } }
    else api('/academy/catalog').then((c) => { window.__llCat = c; }).catch(() => {});
    if (my !== state.rid) return;
    if (cat && window.LLAcademy && window.LLAcademy.setCatalog) window.LLAcademy.setCatalog(cat);
    const tt = (k) => (HOME[state.lang] && HOME[state.lang][k]) || HOME.en[k];
    const plans = (cat && cat.plans) || [];
    const domains = (cat && cat.domains) || [];
    const total = domains.reduce((n, d) => n + d.courses.length, 0);
    const len = (p) => (p.days <= 14 ? tt('w2') : p.days <= 31 ? tt('m1') : tt('m3'));
    const price = (n) => `${Number(n).toLocaleString(state.lang, { maximumFractionDigits: 4 })} Pi`;
    view().innerHTML = `
      <section class="hero" id="hero">
        <div class="hero-slides">${HERO_IMAGES.map(() => '<div class="slide"></div>').join('')}</div>
        <div class="hero-dots">${HERO_IMAGES.map(() => '<i></i>').join('')}</div>
        <div class="hero-body">
          <h1>${esc(tt('hero_title'))}</h1><p>${esc(tt('hero_text'))}</p>
          <div class="row"><a class="btn warm" href="#/academy">${esc(tt('see_courses'))}</a><a class="btn alt" href="#/" data-action="goto-plans">${esc(tt('see_plans'))}</a></div>
        </div>
      </section>
      <section class="home-stats">
        <div><b>${esc(total || 39)}</b><span>${esc(tt('stat_courses'))}</span></div>
        <div><b>${esc(domains.length || 11)}</b><span>${esc(tt('stat_modules'))}</span></div>
        <div><b>1</b><span>${esc(tt('stat_payment'))}</span></div>
        <div><b>${esc(plans.length || 3)}</b><span>${esc(tt('stat_plans'))}</span></div>
      </section>
      ${popularSection(domains, tt)}
      <section class="ban"><img src="/img/trophy.png" alt="" width="100" height="62" loading="lazy"><p>${esc(tt('ban_a'))}<br><em>${esc(tt('ban_b'))}</em></p></section>
      <section id="plans" class="home-sec">
        <h2>${esc(tt('plans_title'))}</h2><p class="muted">${esc(tt('plans_sub'))}</p>
        <div class="home-plans">${plans.map((p, i) => `<article class="plan-card plan-${esc(p.id)}">
          <div class="plan-top"><span class="plan-tag">${esc(tt('plan_' + p.id))}</span>${p.id === 'steady' ? `<span class="plan-best">${esc(tt('popular'))}</span>` : ''}</div>
          <div class="plan-len">${esc(len(p))}</div>
          <div class="plan-price">${esc(price(p.price_pi))}</div>
          <p class="plan-once">${esc(tt('one_payment'))}</p>
          <ul><li>${esc(p.daily_cap)} ${esc(tt('per_day'))}</li><li>${esc(tt('plan_' + p.id + '_d'))}</li><li>${esc(tt('daily_reminder'))}</li></ul>
          <a class="btn block" href="#/academy">${esc(tt('choose_course'))}</a></article>`).join('')}</div>
      </section>
      <section class="home-sec">
        <h2>${esc(tt('how_title'))}</h2>
        <div class="home-steps">${[1, 2, 3, 4].map((n) => `<div class="hstep"><div class="n">${n}</div><div><b>${esc(tt('how' + n + '_t'))}</b><p class="muted">${esc(tt('how' + n + '_d'))}</p></div></div>`).join('')}</div>
      </section>
      <section class="home-sec">
        <h2>${esc(tt('modules_title'))}</h2><p class="muted">${esc(tt('modules_sub'))}</p>
        <div class="home-modules">${domains.map((d) => window.LLAcademy ? window.LLAcademy.moduleCard(d) : '').join('')}</div>
      </section>
      <section class="home-sec">
        <h2>${esc(tt('why_title'))}</h2>
        <div class="why">${[['🤖', 'why1'], ['π', 'why2'], ['🌍', 'why3'], ['🔒', 'why4']].map(([ic, k]) => `<div class="card"><div class="ic">${ic}</div><b>${esc(tt(k + '_t'))}</b><p class="muted">${esc(tt(k + '_d'))}</p></div>`).join('')}</div>
        <p class="hint">${esc(tt('ai_note'))}</p>
      </section>`;
    startHero();
  }

  function pageMe() {
    view().innerHTML = `
      <h1>${esc(t('me_title'))}</h1>
      <div class="card">
        ${state.user ? `<div class="who">${avatar(state.user.id, state.user.has_photo, state.user.display_name || state.user.username, 44)}<p>${esc(t('signed_as'))} <b>@${esc(state.user.username)}</b></p></div>
          <div class="actions"><a class="btn small" href="#/academy/mine">${esc(window.LLAcademy ? window.LLAcademy.tr('my_courses') : 'My courses')}</a>
            ${state.user.admin ? `<a class="btn small alt" href="#/admin">${esc(t('admin'))}</a>` : ''}</div>`
          : `<p>${esc(t('members_only'))}</p><button class="btn" data-action="sign-in">${esc(t('sign_in'))}</button>`}
      </div>
      ${state.user ? '<div id="tn-card"></div>' : ''}
      <div class="card"><label>${esc(t('language_label'))}</label>
        <div class="actions"><button class="chip ${state.lang === 'en' ? 'on' : ''}" data-action="set-lang" data-lang="en">English</button><button class="chip ${state.lang === 'fr' ? 'on' : ''}" data-action="set-lang" data-lang="fr">Français</button></div></div>
      <div class="card"><p><a href="#/about">${esc(t('about'))}</a></p><p><a href="/privacy.html">${esc(t('privacy'))}</a></p><p><a href="/terms.html">${esc(t('terms'))}</a></p></div>
      ${state.user ? `<div class="actions"><button class="btn small alt" data-action="sign-out">${esc(t('sign_out'))}</button><button class="btn small danger" data-action="delete-account">${esc(t('delete_account'))}</button></div>` : ''}`;
    if (state.user && window.LLTest) window.LLTest.mountMe(document.getElementById('tn-card'));
  }

  function pageAbout() {
    const tt = (k) => (HOME[state.lang] && HOME[state.lang][k]) || HOME.en[k];
    view().innerHTML = `<h1>${esc(t('about_title'))}</h1><div class="card"><p>${esc(tt('hero_text'))}</p>
      <p>${esc(tt('plans_sub'))}</p><p>${esc(tt('ai_note'))}</p>
      <p><a href="/privacy.html">${esc(t('privacy'))}</a> · <a href="/terms.html">${esc(t('terms'))}</a></p></div>`;
  }

  function pageAdmin() {
    if (!state.user || !state.user.admin) return needSignIn();
    return window.LLAdmin ? window.LLAdmin.page() : failed();
  }

  // ---------------------------------------------------------------- router
  const routes = [
    [/^#\/?$/, () => pageHome(), 'home'],
    [/^#\/me$/, () => pageMe(), 'me'],
    [/^#\/about$/, () => pageAbout(), 'me'],
    [/^#\/guide$/, () => (window.LLGuide ? window.LLGuide.page() : failed()), 'me'],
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
    document.body.classList.toggle('on-home', /^#\/?$/.test(h)); // the name/user band shows on the home page only
    document.body.classList.remove('hide-tabs');
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- actions & forms
  const idUrl = (el, tail) => `/bookings/${encodeURIComponent(el.dataset.id)}/${tail}`;
  const refresh = () => route();
  const actions = {
    'sign-in': () => signIn(),
    'goto-plans': () => { const el = document.getElementById('plans'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'sign-out': () => { signOutLocal(); toast('OK'); pageMe(); },
    'go-me': () => { location.hash = '#/me'; },
    'set-lang': (el) => setLang(el.dataset.lang),
    'toggle-lang': () => setLang(state.lang === 'fr' ? 'en' : 'fr'),
    'reload': () => route(),
    'close-modal': () => closeModal(),
    'delete-account': async () => {
      if (!confirm(t('delete_confirm'))) return;
      try { await api('/me', { method: 'DELETE' }); signOutLocal(); toast(t('deleted')); location.hash = '#/'; } catch (e) { toast(errText(e), true); }
    },
  };


  // ---- Academy (AI tutor) plug-in: its own file adds routes, actions and a home card.
  if (window.LLAcademy) {
    window.LLAcademy.init({ api, view, loading, failed, toast, state, initPi, isPiBrowser, actions, openModal, closeModal, refresh: () => route() });
    routes.push(...window.LLAcademy.routes());
  }
  if (window.LLAdmin) window.LLAdmin.init({ api, view, loading, failed, toast, state, actions });
  if (window.LLGuide) window.LLGuide.init({ view, state });
  if (window.LLTest) window.LLTest.init({ api, toast, state, actions, openModal });

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (el && actions[el.dataset.action]) { ev.preventDefault(); actions[el.dataset.action](el); return; }
    if (ev.target.id === 'modal') closeModal();
  });


  function setLang(l) {
    state.lang = l; store.set('ll_lang', l); document.documentElement.lang = l;
    applyStaticI18n(); renderAuth(); route();
  }
  function applyStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }

  window.addEventListener('hashchange', route);
  // The bottom bar slides away while reading (scrolling down) and comes back as soon as the learner scrolls up.
  (function tabsOnScroll() {
    let last = window.scrollY; let tick = false;
    window.addEventListener('scroll', () => {
      if (tick) return; tick = true;
      requestAnimationFrame(() => {
        const y = window.scrollY; const d = y - last;
        const bottom = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
        if (y < 60 || d < -6 || bottom) document.body.classList.remove('hide-tabs');
        else if (d > 8) document.body.classList.add('hide-tabs');
        if (Math.abs(d) > 6) last = y; tick = false;
      });
    }, { passive: true });
  })();
  document.documentElement.lang = state.lang;
  applyStaticI18n(); renderAuth(); initPi();
  api('/config').then((c) => {
    if (c && c.categories) state.categories = c.categories;
    if (c && c.cities) state.cities = c.cities;
    state.policy = c && c.policy;
    if (c && c.network) state.network = c.network;
  }).catch(() => {}).finally(() => { restoreSession().finally(route); });
})();
// wake a sleeping server at once (free hosting), so the first payment never meets a cold start
try { fetch('/api/health', { cache: 'no-store' }).catch(() => {}); } catch { /* ignore */ }
