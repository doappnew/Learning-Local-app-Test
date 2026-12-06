'use strict';
// Welcome + legal gate (v44).
// 1) A calm welcome page: the name slides in from the right, golden lights run along the orbits of the logo, two small links to the legal texts.
// 2) Unless the person already accepted the current version of the terms, they must read the terms of use (scroll to the end), tick the box
//    and accept before the app is reachable. The privacy policy is only linked (welcome page, account page), not imposed.
// The acceptance is kept on the phone (ll_legal) and sent to the server once the person is signed in (POST /api/consent).
// Skipped for automated browsers (navigator.webdriver) unless the address has ?splash=1.
(() => {
  const VERSION = '2026-12-07'; // change this date when the legal texts change: everybody is asked again
  const SPLASH_MS = 10000;
  const KEY = 'll_legal';
  const rd = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };
  const getAcc = () => { try { const o = JSON.parse(rd(KEY) || 'null'); return o && o.v === VERSION ? o : null; } catch { return null; } };

  // ---- send the acceptance to the server as soon as there is a signed-in session (once per version)
  let syncTimer = 0;
  function sync() {
    const acc = getAcc();
    if (!acc || acc.sent) { clearInterval(syncTimer); syncTimer = 0; return; }
    const token = rd('ll_token');
    if (!token) return;
    fetch('/api/consent', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ version: VERSION, lang: acc.lang === 'fr' ? 'fr' : 'en' }) })
      .then((r) => { if (r.ok) { const a = getAcc(); if (a) { a.sent = 1; wr(KEY, JSON.stringify(a)); } } })
      .catch(() => { /* retried on the next tick */ });
  }
  function startSync() { if (!syncTimer) { syncTimer = setInterval(sync, 4000); sync(); } }
  startSync();


  // ---- sign-in lock: the app stays blocked until the person is signed in with Pi (token kept by app.js under ll_token).
  // Watches the session all the time: after a sign-out, or when the server refuses an old token, the lock comes back.
  function installLock() {
    const L = {
      en: { t: 'Sign in to continue', p: 'Sign in with your Pi account to enter Learning Local. Nothing in the app can be used before you sign in.', b: 'Sign in with Pi', n: 'Open this app in Pi Browser to sign in.', lang: 'EN | FR' },
      fr: { t: 'Connectez-vous pour continuer', p: "Connectez-vous avec votre compte Pi pour entrer dans Learning Local. Rien dans l'application n'est utilisable avant la connexion.", b: 'Se connecter avec Pi', n: "Ouvrez cette application dans Pi Browser pour vous connecter.", lang: 'FR | EN' },
    };
    const st = document.createElement('style');
    st.textContent = `
#toast { z-index: 10001 !important; }
html.lock-on, html.lock-on body { overflow: hidden; }
#signlock { position: fixed; inset: 0; z-index: 9998; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 28px 26px; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background: radial-gradient(120% 80% at 50% 30%, #0b3a8f 0%, #06245f 58%, #04163d 100%); }
#signlock img { width: 92px; height: 92px; object-fit: contain; background: #fff; padding: 7px; box-sizing: border-box; border-radius: 24px; box-shadow: 0 10px 36px rgba(0,0,0,.35); }
#signlock h2 { margin: 24px 0 8px; font-size: 1.4rem; font-weight: 800; }
#signlock p { margin: 0 auto; max-width: 320px; line-height: 1.5; color: #d6e5ff; font-size: .98rem; }
#signlock .sl-btn { margin-top: 26px; width: min(100%, 320px); border: 0; border-radius: 14px; padding: 15px 16px; font: inherit; font-size: 1.08rem; font-weight: 800; cursor: pointer; background: linear-gradient(180deg, #ffd978, #f6be43); color: #06245f; box-shadow: 0 8px 24px rgba(246,190,67,.35); }
#signlock .sl-btn:disabled { opacity: .6; }
#signlock .sl-note { margin-top: 14px; font-size: .82rem; color: rgba(214,229,255,.75); }
#signlock .sl-lang { position: absolute; top: max(12px, env(safe-area-inset-top)); right: 14px; border: 1.5px solid #f6be43; background: rgba(6,36,95,.5); color: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
`;
    document.head.appendChild(st);
    let el = null; let lg = (rd('ll_lang') || navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
    const paintLock = () => {
      const x = L[lg];
      el.innerHTML = `<button class="sl-lang" data-lk="lang" aria-label="Language">${x.lang}</button><img src="/img/logo-mark.png" alt="" width="92" height="92"><h2>${x.t}</h2><p>${x.p}</p><button class="sl-btn" data-action="sign-in">${x.b}</button><div class="sl-note">${x.n}</div>`;
    };
    const check = () => {
      const signed = !!rd('ll_token');
      if (signed && el) { el.remove(); el = null; document.documentElement.classList.remove('lock-on'); }
      if (!signed && !el) {
        el = document.createElement('div'); el.id = 'signlock'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Learning Local');
        el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-lk="lang"]'); if (b) { lg = lg === 'fr' ? 'en' : 'fr'; wr('ll_lang', lg); paintLock(); } });
        document.body.appendChild(el); paintLock(); document.documentElement.classList.add('lock-on');
      }
    };
    check(); setInterval(check, 300);
  }

  const forced = /[?&]splash=1/.test(location.search);
  if (!forced && navigator.webdriver) return;
  installLock();
  let seen = false; try { seen = sessionStorage.getItem('ll_welcome') === '1'; } catch { /* show it */ }
  if (!forced && seen && getAcc()) return; // already shown this session and already accepted
  try { sessionStorage.setItem('ll_welcome', '1'); } catch { /* ignore */ }

  let lang = (rd('ll_lang') || navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const TX = {
    en: {
      privacy: 'Privacy policy', terms: 'Terms of use',
      introTitle: 'What is Learning Local for?',
      introLead: 'Learning Local is an academy that guides and supports each learner in many fields of training, step by step, at their own pace.',
      intro: ['39 courses in 11 fields: languages, technology, business, trades, health and more.', 'Virtual teachers explain every lesson aloud and answer your questions at any time. The lesson adapts to your level.', 'Quizzes to measure your progress, and PDF sheets to keep.', 'You pay once in Pi for the period you choose (no automatic renewal).'],
      introEnd: 'Before you start, please read the terms of use below.', step: (n) => `Step ${n} of 2`, back: 'Back', cont: 'Continue',
      hint: 'Scroll to the end of the text to continue.', ready: 'You can continue.',
      check: 'I have read and I accept the terms of use.', accept: 'Accept and enter', loading: 'Loading...',
      fail: 'The text could not be loaded. Check your connection, then try again.', retry: 'Try again', lang: 'EN | FR',
      tap: 'Tap to continue',
    },
    fr: {
      privacy: 'Politique de confidentialité', terms: "Conditions d'utilisation",
      introTitle: 'À quoi sert Learning Local ?',
      introLead: 'Learning Local est une académie qui accompagne chaque apprenant dans de nombreux domaines de formation, pas à pas, à son rythme.',
      intro: ['39 cours répartis en 11 domaines : langues, informatique, affaires, métiers, santé et plus.', 'Des professeurs virtuels expliquent chaque leçon à voix haute et répondent à vos questions à tout moment. La leçon s\'adapte à votre niveau.', 'Des quiz pour mesurer vos progrès et des fiches PDF à conserver.', 'Vous payez une seule fois en Pi pour la période choisie (aucun renouvellement automatique).'],
      introEnd: 'Avant de commencer, lisez les conditions d\'utilisation ci-dessous.', step: (n) => `Étape ${n} sur 2`, back: 'Retour', cont: 'Continuer',
      hint: 'Faites défiler jusqu\'à la fin du texte pour continuer.', ready: 'Vous pouvez continuer.',
      check: "J'ai lu et j'accepte les conditions d'utilisation.", accept: 'Accepter et entrer', loading: 'Chargement...',
      fail: 'Le texte n\'a pas pu être chargé. Vérifiez votre connexion, puis réessayez.', retry: 'Réessayer', lang: 'FR | EN',
      tap: 'Touchez pour continuer',
    },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
@font-face { font-family: "GT Montserrat"; font-weight: 800; font-style: normal; font-display: swap; src: url(/fonts/montserrat-800.woff2) format("woff2"); }
html.gate-on, html.gate-on body { overflow: hidden; }
#gate { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background: radial-gradient(120% 80% at 50% 38%, #0b3a8f 0%, #06245f 55%, #04163d 100%); transition: opacity .6s ease, transform .6s ease; }
#gate.out { opacity: 0; transform: scale(1.04); pointer-events: none; }
.gt-lang { position: absolute; top: max(12px, env(safe-area-inset-top)); right: 14px; z-index: 3; border: 1.5px solid #f6be43; background: rgba(6,36,95,.5); color: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
.gt-splash { flex: 1; position: relative; overflow: hidden; }
.gt-art { position: absolute; bottom: 0; left: 50%; width: min(100vw, calc(100vh * .5629)); aspect-ratio: 800 / 1421; container-type: inline-size; background: url(/img/welcome-bg.jpg) center / 100% 100% no-repeat; transform: translateX(-50%); animation: gt-appear 1.8s ease-out both; }
.gt-art::before { content: ''; position: absolute; left: 0; right: 0; top: -40vh; height: calc(40vh + 14cqw); z-index: 0; pointer-events: none; background: linear-gradient(180deg, #06245f, #06245f calc(100% - 15cqw), rgba(6,36,95,0)); }
@keyframes gt-appear { from { opacity: 0; } to { opacity: 1; } }
.gt-art > * { position: absolute; margin: 0; }
.gt-glow { left: 22%; top: 12%; width: 56%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, rgba(140,205,255,.38), transparent 66%); pointer-events: none; opacity: 0; animation: gt-bloom 2s ease-out .3s both, gt-pulse 4.5s ease-in-out 2.3s infinite; will-change: opacity, transform; }
@keyframes gt-bloom { 0% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; } 100% { opacity: .35; transform: scale(1.05); } }
@keyframes gt-pulse { 0%, 100% { opacity: .15; transform: scale(1); } 50% { opacity: .55; transform: scale(1.05); } }
.gt-orb { left: 0; top: 0; width: 800px; height: 1421px; transform-origin: 0 0; pointer-events: none; }
.gt-comet { position: absolute; left: 0; top: 0; width: 120px; height: 7px; border-radius: 7px; background: linear-gradient(90deg, rgba(255,227,154,0), #ffe39a 85%, #fff6d6); box-shadow: 0 0 10px 2px rgba(246,190,67,.85); offset-rotate: auto; offset-anchor: 100% 50%; animation: gt-go var(--dur) linear var(--del) infinite both; will-change: offset-distance; }
.gt-comet.s { width: 80px; height: 5px; }
@keyframes gt-go { from { offset-distance: 0%; } to { offset-distance: 100%; } }
.gt-stars { inset: 0; pointer-events: none; }
.gt-stars i { position: absolute; width: var(--s); height: var(--s); border-radius: 50%; background: #ffd978; box-shadow: 0 0 8px 2px rgba(255,217,120,.8); opacity: 0; animation: gt-tw var(--t) ease-in-out var(--d) infinite; }
@keyframes gt-tw { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
.gt-name { left: 0; right: 0; top: 44.5%; text-align: center; font-family: "GT Montserrat", "Montserrat", "Segoe UI", system-ui, sans-serif; font-weight: 800; text-transform: uppercase; line-height: 1; animation: gt-slide 2.4s cubic-bezier(.2,.7,.2,1) 1.6s both; }
.gt-name b { display: block; font-size: 9.6cqw; font-weight: 800; letter-spacing: .11em; padding-left: .11em; color: #fff; background: linear-gradient(180deg, #ffffff 30%, #cfe1ff); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.gt-name span { display: flex; align-items: center; justify-content: center; gap: 3.2cqw; margin-top: 2.6cqw; font-size: 5.4cqw; letter-spacing: .62em; padding-left: .62em; color: #f6be43; }
.gt-name span::before, .gt-name span::after { content: ''; width: 11cqw; height: .45cqw; background: linear-gradient(90deg, transparent, #f6be43); border-radius: 1cqw; }
.gt-name span::after { background: linear-gradient(270deg, transparent, #f6be43); }
@keyframes gt-slide { from { transform: translateX(70vw); opacity: 0; } 60% { opacity: 1; } to { transform: none; opacity: 1; } }
.gt-intro { background: linear-gradient(180deg, #eaf2ff, #f8fbff); border: 1.5px solid #f6be43; border-radius: 14px; padding: 12px 14px 8px; margin: 0 0 18px; }
.gt-intro h2 { margin: 0 0 6px !important; font-size: 1.12rem !important; color: #06245f; }
.gt-intro ul { margin: 0; padding-left: 1.1rem; } .gt-intro li { margin: .35rem 0 .5rem; }
.gt-intro p { margin: .4rem 0 .6rem; font-weight: 700; color: #06245f; }
.gt-intro p.gt-lead { font-weight: 600; font-size: 1.04rem; line-height: 1.5; color: #10243f; margin: 0 0 .5rem; }
.gt-links { position: absolute; text-shadow: 0 1px 8px rgba(4,22,61,.9); left: 0; right: 0; bottom: max(26px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 12px; animation: gt-fade .8s ease 4.2s both; z-index: 2; }
.gt-links > div { display: flex; gap: 22px; flex-wrap: wrap; justify-content: center; }
.gt-links a { color: #c9dcff; font-size: .85rem; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; background: none; border: 0; font-family: inherit; padding: 4px; }
.gt-links small { color: rgba(201,220,255,.6); font-size: .75rem; }
@keyframes gt-fade { from { opacity: 0; } to { opacity: 1; } }
.gt-read { flex: 1; display: flex; flex-direction: column; min-height: 0; background: #f4f8ff; color: #10243f; }
.gt-head { padding: max(14px, env(safe-area-inset-top)) 16px 10px; padding-right: 96px; background: linear-gradient(180deg, #06245f, #0756c9); color: #fff; }
.gt-head small { display: block; color: #f6be43; font-weight: 700; font-size: .78rem; letter-spacing: .02em; }
.gt-head b { display: block; font-size: 1.18rem; margin-top: 2px; }
.gt-doc { flex: 1; overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 16px 18px 28px; font-size: 1rem; line-height: 1.6; }
.gt-doc h1 { font-size: 1.25rem; margin: 0 0 .6rem; color: #06245f; } .gt-doc h2 { font-size: 1.08rem; margin: 1.3rem 0 .35rem; color: #06245f; }
.gt-doc p, .gt-doc li { margin: .4rem 0; } .gt-doc ul { padding-left: 1.2rem; } .gt-doc a { color: #0756c9; } .gt-doc hr { border: 0; border-top: 1px solid #cfe0f7; margin: 1.4rem 0; }
.gt-foot { padding: 10px 16px max(14px, env(safe-area-inset-bottom)); background: #fff; border-top: 1px solid #d9e6f8; box-shadow: 0 -6px 18px rgba(6,36,95,.08); }
.gt-prog { height: 4px; border-radius: 4px; background: #dbe7fa; overflow: hidden; margin-bottom: 8px; } .gt-prog i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #f6be43, #ffd978); transition: width .15s linear; }
.gt-hint { margin: 0 0 8px; font-size: .84rem; color: #4a6283; } .gt-hint.ok { color: #0a7a3a; font-weight: 600; }
.gt-check { display: flex; gap: 10px; align-items: flex-start; margin: 0 0 10px; font-size: .92rem; line-height: 1.4; color: #10243f; }
.gt-check input { width: 22px; height: 22px; flex: none; margin-top: 1px; accent-color: #0756c9; }
.gt-row { display: flex; gap: 10px; }
.gt-btn { flex: 1; border: 0; border-radius: 12px; padding: 13px 14px; font: inherit; font-size: 1rem; font-weight: 800; cursor: pointer; background: linear-gradient(180deg, #ffd978, #f6be43); color: #06245f; }
.gt-btn.ghost { flex: 0 0 auto; background: #e8f0fc; color: #06245f; font-weight: 700; }
.gt-btn:disabled { opacity: .4; cursor: not-allowed; }
.gt-load { padding: 40px 20px; text-align: center; color: #4a6283; }
@media (prefers-reduced-motion: reduce) { #gate *, #gate { animation-duration: .01s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01s !important; } .gt-orb, .gt-stars { display: none; } }
`;
  document.head.appendChild(css);

  const root = document.createElement('div');
  root.id = 'gate'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Learning Local');
  document.body.appendChild(root);
  document.documentElement.classList.add('gate-on');

  let closed = false; let timer = 0; let view = { name: 'splash' }; let readyAt = Date.now() + 3000;
  const cache = {}; // parsed legal pages: { privacy: Element, terms: Element }

  function finish() {
    if (closed) return; closed = true; clearTimeout(timer);
    root.classList.add('out'); document.documentElement.classList.remove('gate-on');
    setTimeout(() => root.remove(), 700);
  }
  function accept() {
    wr(KEY, JSON.stringify({ v: VERSION, at: new Date().toISOString(), lang }));
    startSync();
    finish();
  }
  function advance() {
    clearTimeout(timer);
    if (getAcc()) finish(); else showDoc('terms', 'flow');
  }

  // ---- screen 1: welcome. The owner's artwork (globe, robot, golden orbits) stays; golden lights run along its orbits and sparkle around it.
  const STARS = Array.from({ length: 12 }, () => `<i style="left:${(8 + Math.random() * 84).toFixed(1)}%;top:${(8 + Math.random() * 36).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--t:${(2.4 + Math.random() * 3).toFixed(1)}s;--d:${(Math.random() * 4).toFixed(1)}s"></i>`).join('');
  // golden lights travel along three ellipses that follow the orbits of the artwork (800 x 1421 units); only small elements move, so the phone stays smooth
  const ellipsePath = (cx, cy, rx, ry, deg) => {
    const a = (deg * Math.PI) / 180; const dx = rx * Math.cos(a); const dy = rx * Math.sin(a);
    const f = (n) => n.toFixed(1);
    return `M ${f(cx + dx)} ${f(cy + dy)} A ${rx} ${ry} ${deg} 1 1 ${f(cx - dx)} ${f(cy - dy)} A ${rx} ${ry} ${deg} 1 1 ${f(cx + dx)} ${f(cy + dy)}`;
  };
  const COMETS = [[405, 405, 350, 118, -14, 6, 0, ''], [405, 405, 350, 118, -14, 6, -3, 's'], [400, 420, 300, 95, -22, 8.5, -1, 's'], [410, 390, 330, 150, 12, 10, -5, '']]
    .map(([cx, cy, rx, ry, deg, dur, del, cls]) => `<i class="gt-comet ${cls}" style="offset-path: path('${ellipsePath(cx, cy, rx, ry, deg)}'); --dur:${dur}s; --del:${del}s"></i>`).join('');
  function fitOrbits() { const art = root.querySelector('.gt-art'); const orb = root.querySelector('.gt-orb'); if (art && orb) orb.style.transform = `scale(${(art.clientWidth / 800).toFixed(4)})`; }
  window.addEventListener('resize', fitOrbits);
  function paintSplash() {
    view = { name: 'splash' };
    const x = TX[lang];
    root.innerHTML = `
      <button class="gt-lang" data-g="lang" aria-label="Language">${x.lang}</button>
      <div class="gt-splash" data-g="tap">
        <div class="gt-art">
          <i class="gt-glow"></i>
          <div class="gt-orb" aria-hidden="true">${COMETS}</div>
          <div class="gt-stars" aria-hidden="true">${STARS}</div>
          <h1 class="gt-name" aria-label="Learning Local"><b>Learning</b><span>Local</span></h1>
          <i class="gt-bar"></i>
        </div>
        <div class="gt-links"><div><a data-g="doc" data-doc="privacy">${esc(x.privacy)}</a><a data-g="doc" data-doc="terms">${esc(x.terms)}</a></div><small>${esc(x.tap)}</small></div>
      </div>`;
    fitOrbits();
  }

  // ---- screens 2 and 3: the legal texts
  async function loadDoc(name) {
    if (cache[name]) return cache[name];
    const r = await fetch('/' + name + '.html', { cache: 'no-cache' });
    if (!r.ok) throw new Error('load');
    const d = new DOMParser().parseFromString(await r.text(), 'text/html');
    const el = d.querySelector('.legal');
    if (!el) throw new Error('load');
    el.querySelectorAll('script,style,iframe').forEach((n) => n.remove());
    // inside the gate nothing may navigate away: in-page jumps (French version below) are dropped, other links become plain text
    el.querySelectorAll('a').forEach((a) => {
      if ((a.getAttribute('href') || '').startsWith('#')) { const pv = a.previousSibling; if (pv && pv.nodeType === 3) pv.textContent = pv.textContent.replace(/\s*[·|-]\s*$/, ''); a.remove(); } else a.replaceWith(...a.childNodes);
    });
    cache[name] = el;
    return el;
  }
  function langHtml(el) {
    const kids = [...el.children];
    const i = kids.findIndex((k) => k.id === 'fr');
    if (i < 0) return el.innerHTML;
    const cut = i > 0 && kids[i - 1].tagName === 'HR' ? i - 1 : i;
    return (lang === 'fr' ? kids.slice(i) : kids.slice(0, cut)).map((k) => k.outerHTML).join('');
  }
  async function showDoc(name, mode) {
    view = { name: 'doc', doc: name, mode };
    const x = TX[lang];
    const last = name === 'terms';
    const stepLine = '';
    root.innerHTML = `
      <button class="gt-lang" data-g="lang" aria-label="Language">${x.lang}</button>
      <div class="gt-read">
        <div class="gt-head">${stepLine}<b>${esc(x[name])}</b></div>
        <div class="gt-doc" id="gt-doc"><p class="gt-load">${esc(x.loading)}</p></div>
        <div class="gt-foot" id="gt-foot"></div>
      </div>`;
    const doc = root.querySelector('#gt-doc'); const foot = root.querySelector('#gt-foot');
    let ok = true;
    try { const el = await loadDoc(name); if (view.doc !== name) return; doc.innerHTML = (name === 'terms' ? `<div class="gt-intro"><h2>${esc(x.introTitle)}</h2><p class="gt-lead">${esc(x.introLead)}</p><ul>${x.intro.map((l) => `<li>${esc(l)}</li>`).join('')}</ul><p>${esc(x.introEnd)}</p></div>` : '') + langHtml(el); } catch { ok = false; }
    if (view.doc !== name || closed) return;
    if (!ok) {
      doc.innerHTML = `<p class="gt-load">${esc(x.fail)}</p>`;
      foot.innerHTML = `<div class="gt-row">${mode === 'view' ? `<button class="gt-btn ghost" data-g="back">${esc(x.back)}</button>` : ''}<button class="gt-btn" data-g="retry">${esc(x.retry)}</button></div>`;
      return;
    }
    const canAccept = mode === 'flow' && last;
    foot.innerHTML = `<div class="gt-prog"><i id="gt-p"></i></div><p class="gt-hint" id="gt-h">${esc(x.hint)}</p>
      ${canAccept ? `<label class="gt-check"><input type="checkbox" id="gt-c" disabled><span>${esc(x.check)}</span></label>` : ''}
      <div class="gt-row">${mode === 'view' ? `<button class="gt-btn ghost" data-g="back">${esc(x.back)}</button>` : ''}<button class="gt-btn" id="gt-go" data-g="${mode === 'view' ? 'back' : last ? 'accept' : 'next'}" disabled>${esc(mode === 'view' ? x.back : last ? x.accept : x.cont)}</button></div>`;
    const bar = foot.querySelector('#gt-p'); const hint = foot.querySelector('#gt-h'); const go = foot.querySelector('#gt-go'); const chk = foot.querySelector('#gt-c');
    let atEnd = false;
    const refresh = () => {
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max <= 4 ? 1 : Math.min(1, doc.scrollTop / max);
      bar.style.width = (pct * 100).toFixed(0) + '%';
      if (pct >= 0.985) atEnd = true;
      if (mode === 'view') { go.disabled = false; hint.textContent = ''; return; }
      hint.textContent = atEnd ? x.ready : x.hint; hint.className = 'gt-hint' + (atEnd ? ' ok' : '');
      if (chk) { chk.disabled = !atEnd; go.disabled = !(atEnd && chk.checked); } else go.disabled = !atEnd;
    };
    doc.addEventListener('scroll', refresh, { passive: true });
    if (chk) chk.addEventListener('change', refresh);
    refresh(); setTimeout(refresh, 250);
  }

  root.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-g]'); if (!b) return;
    const g = b.dataset.g;
    if (g === 'lang') {
      lang = lang === 'fr' ? 'en' : 'fr'; wr('ll_lang', lang);
      if (view.name === 'splash') paintSplash(); else showDoc(view.doc, view.mode);
      return;
    }
    if (g === 'tap') { if (Date.now() >= readyAt) advance(); return; }
    if (g === 'doc') { ev.stopPropagation(); clearTimeout(timer); showDoc(b.dataset.doc, 'view'); return; }
    if (g === 'back') {
      if (view.mode === 'view') { paintSplash(); readyAt = Date.now() + 400; clearTimeout(timer); timer = setTimeout(advance, 2500); } else showDoc('terms', 'flow');
      return;
    }
    if (g === 'next') { showDoc('terms', 'flow'); return; }
    if (g === 'retry') { delete cache[view.doc]; showDoc(view.doc, view.mode); return; }
    if (g === 'accept') { const c = root.querySelector('#gt-c'); if (c && c.checked) accept(); }
  });

  paintSplash();
  timer = setTimeout(advance, SPLASH_MS);
  setTimeout(() => { if (!closed && view.name === 'splash') advance(); }, SPLASH_MS + 15000); // safety net: the welcome page can never stay stuck
})();
