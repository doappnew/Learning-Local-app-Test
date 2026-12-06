'use strict';
// Welcome page: a short animated splash on opening the app (once per browser session), with a small "Guide" button.
// Self-contained: it only reads the saved language and /api/health (to show a Testnet note). Skipped for automated browsers
// (navigator.webdriver) unless the address contains ?splash=1, so UI tests are never blocked by it.
(() => {
  const SHOW_MS = 5200;
  let seen = false; try { seen = sessionStorage.getItem('ll_welcome') === '1'; } catch { /* storage unavailable: show it */ }
  const forced = /[?&]splash=1/.test(location.search);
  if (!forced && (seen || navigator.webdriver)) return;
  try { sessionStorage.setItem('ll_welcome', '1'); } catch { /* ignore */ }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let lang = 'en';
  try { lang = localStorage.getItem('ll_lang') || ((navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en'); } catch { /* default */ }
  if (lang !== 'fr') lang = 'en';
  const TX = {
    en: {
      tag: 'Learn with virtual teachers, at your own pace.', f1: '39 courses', f2: 'Voice teachers', f3: 'Quizzes & PDF', enter: 'Enter', guide: 'Guide', ok: 'Got it', gt: 'How it works',
      testnet: 'Testnet: Test-Pi has no value',
      steps: [['Sign in', 'Open the app in Pi Browser and tap Sign in, in the Me tab.'], ['Pick a course', 'Open Academy: 11 fields, each with its own courses and a teacher.'],
        ['Choose a plan', 'Pick 2 weeks, 1 month or 3 months, and the part of the day you prefer. One payment in Pi covers the whole period.'],
        ['Learn with your teacher', 'Write or speak to the teacher, follow the lesson, take quizzes and download your lesson as a PDF.'], ['Come back daily', 'My courses shows your progress and reminds you of your lesson time.']],
    },
    fr: {
      tag: 'Apprenez avec des professeurs virtuels, à votre rythme.', f1: '39 cours', f2: 'Professeurs à la voix', f3: 'Quiz et PDF', enter: 'Entrer', guide: 'Guide', ok: 'J\'ai compris', gt: 'Comment ça marche',
      testnet: 'Testnet : le Test-Pi n\'a aucune valeur',
      steps: [['Se connecter', 'Ouvrez l\'application dans le Pi Browser puis appuyez sur Se connecter, dans l\'onglet Moi.'], ['Choisir un cours', 'Ouvrez Academy : 11 domaines, chacun avec ses cours et son professeur.'],
        ['Choisir une formule', 'Prenez 2 semaines, 1 mois ou 3 mois, et le moment de la journée qui vous convient. Un seul paiement en Pi couvre toute la période.'],
        ['Apprendre avec votre professeur', 'Écrivez ou parlez au professeur, suivez la leçon, faites des quiz et téléchargez votre leçon en PDF.'], ['Revenir chaque jour', 'Mes cours montre votre progression et vous rappelle l\'heure de votre leçon.']],
    },
  };
  const t = () => TX[lang];

  const root = document.createElement('div');
  root.id = 'welcome'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Learning Local');
  document.body.appendChild(root);
  document.documentElement.classList.add('welcome-on');
  let timer = null; let closed = false; let net = false;

  function finish() {
    if (closed) return; closed = true; clearTimeout(timer);
    root.classList.add('out'); document.documentElement.classList.remove('welcome-on');
    setTimeout(() => root.remove(), 700);
  }
  function holdOpen() { clearTimeout(timer); root.classList.add('held'); }

  function paint(mode) {
    const x = t();
    const letters = 'Learning Local'.split('').map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    root.className = (root.classList.contains('out') ? 'out ' : '') + (mode === 'guide' ? 'guide-mode ' : '') + (root.classList.contains('held') ? 'held' : '');
    root.innerHTML = `
      <div class="wl-bg" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i><i class="grid"></i></div>
      <button class="wl-lang" data-w="lang" aria-label="Language">${lang === 'fr' ? 'FR | EN' : 'EN | FR'}</button>
      ${mode === 'guide' ? `
      <div class="wl-card wl-guide"><h2>${esc(x.gt)}</h2>
        <ol>${x.steps.map((s, i) => `<li style="--d:${i}"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></li>`).join('')}</ol>
        ${net ? `<p class="wl-net">${esc(x.testnet)}</p>` : ''}
        <button class="wl-btn primary" data-w="close">${esc(x.ok)}</button></div>` : `
      <div class="wl-center">
        <div class="wl-logo"><span class="ring r1"></span><span class="ring r2"></span><img src="/icon-512.png" alt="" width="84" height="84"></div>
        <h1 class="wl-title" aria-label="Learning Local">${letters}</h1>
        <p class="wl-tag">${esc(x.tag)}</p>
        <div class="wl-feats"><span>${esc(x.f1)}</span><span>${esc(x.f2)}</span><span>${esc(x.f3)}</span></div>
        ${net ? `<p class="wl-net">${esc(x.testnet)}</p>` : ''}
      </div>
      <div class="wl-actions"><button class="wl-btn ghost" data-w="guide">${esc(x.guide)}</button><button class="wl-btn primary" data-w="close">${esc(x.enter)}</button></div>
      <div class="wl-bar" aria-hidden="true"><i style="animation-duration:${SHOW_MS}ms"></i></div>`}`;
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-w]'); if (!b) return;
    const a = b.dataset.w;
    if (a === 'close') finish();
    else if (a === 'guide') { holdOpen(); paint('guide'); }
    else if (a === 'lang') { lang = lang === 'fr' ? 'en' : 'fr'; try { localStorage.setItem('ll_lang', lang); } catch { /* ignore */ } paint(root.classList.contains('guide-mode') ? 'guide' : 'home'); if (!root.classList.contains('held')) holdOpen(); }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') finish(); });
  paint('home');
  timer = setTimeout(finish, SHOW_MS);
  fetch('/api/health').then((r) => r.json()).then((h) => { if (h && h.network === 'testnet' && !closed) { net = true; paint(root.classList.contains('guide-mode') ? 'guide' : 'home'); } }).catch(() => {});
})();
