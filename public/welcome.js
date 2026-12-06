'use strict';
// Welcome page (v27): royal-blue and gold, built on the owner's artwork (text removed, then rebuilt as live text in EN/FR). Shown once per browser session for a few seconds,
// with a small "Guide" button. Skipped for automated browsers (navigator.webdriver) unless the address has ?splash=1.
(() => {
  const SHOW_MS = 6200;
  let seen = false; try { seen = sessionStorage.getItem('ll_welcome') === '1'; } catch { /* storage unavailable: show it */ }
  const forced = /[?&]splash=1/.test(location.search);
  if (!forced && (seen || navigator.webdriver)) return;
  try { sessionStorage.setItem('ll_welcome', '1'); } catch { /* ignore */ }
  let lang = 'en'; try { lang = (localStorage.getItem('ll_lang') || navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en'; } catch { /* default */ }
  const TX = {
    en: { tag: 'Learn with virtual teachers,<br>at your own pace.', c1: '39 Courses', c2: 'Voice Teachers', c3: 'Quizzes & PDFs', prep: 'Preparing your learning space...', guide: 'Guide' },
    fr: { tag: 'Apprenez avec des professeurs virtuels,<br>à votre rythme.', c1: '39 Cours', c2: 'Professeurs à la voix', c3: 'Quiz et PDF', prep: 'Préparation de votre espace d\'apprentissage...', guide: 'Guide' },
  };
  const ICON = {
    book: '<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.6-5-2-9-2v14c4 0 7 .4 9 2 2-1.6 5-2 9-2V4c-4 0-7 .4-9 2z"/><path d="M12 6v14"/></svg>',
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  };
  const root = document.createElement('div');
  root.id = 'welcome'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Learning Local');
  document.body.appendChild(root);
  document.documentElement.classList.add('welcome-on');
  let closed = false; let timer = 0;

  // sparkles around the orbit (positions in % of the artwork)
  const stars = Array.from({ length: 22 }, () => `<i style="left:${(6 + Math.random() * 88).toFixed(1)}%;top:${(8 + Math.random() * 38).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--t:${(2 + Math.random() * 3).toFixed(1)}s;--d:${(Math.random() * 3).toFixed(1)}s"></i>`).join('');
  function paint() {
    const x = TX[lang];
    root.innerHTML = `
      <div class="wl-art">
        <i class="wl-bloom"></i><div class="wl-stars" aria-hidden="true">${stars}</div>
        <button class="wl-lang" data-w="lang" aria-label="Language">${lang === 'fr' ? 'FR | EN' : 'EN | FR'}</button>
        <h1 class="wl-title">Learning Local</h1>
        <i class="wl-line"></i>
        <p class="wl-tag">${x.tag}</p>
        <div class="wl-chips"><span>${ICON.book}<b>${esc(x.c1)}</b></span><span>${ICON.mic}<b>${esc(x.c2)}</b></span><span>${ICON.doc}<b>${esc(x.c3)}</b></span></div>
        <div class="wl-prog"><i style="animation-duration:${SHOW_MS}ms"></i></div>
        <p class="wl-prep">${esc(x.prep)}</p>
        <a class="wl-guide" href="#/guide" data-w="guide">${x.guide}</a>
      </div>`;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function finish() {
    if (closed) return; closed = true; clearTimeout(timer);
    root.classList.add('out'); document.documentElement.classList.remove('welcome-on');
    setTimeout(() => root.remove(), 800);
  }
  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-w]');
    if (b && b.dataset.w === 'lang') { lang = lang === 'fr' ? 'en' : 'fr'; try { localStorage.setItem('ll_lang', lang); } catch { /* ignore */ } paint(); return; }
    finish();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') finish(); });
  paint();
  timer = setTimeout(finish, SHOW_MS);
})();
