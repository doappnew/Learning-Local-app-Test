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

  const forced = /[?&]splash=1/.test(location.search);
  if (!forced && navigator.webdriver) return;
  let seen = false; try { seen = sessionStorage.getItem('ll_welcome') === '1'; } catch { /* show it */ }
  if (!forced && seen && getAcc()) return; // already shown this session and already accepted
  try { sessionStorage.setItem('ll_welcome', '1'); } catch { /* ignore */ }

  let lang = (rd('ll_lang') || navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  const TX = {
    en: {
      privacy: 'Privacy policy', terms: 'Terms of use', step: (n) => `Step ${n} of 2`, back: 'Back', cont: 'Continue',
      hint: 'Scroll to the end of the text to continue.', ready: 'You can continue.',
      check: 'I have read and I accept the terms of use.', accept: 'Accept and enter', loading: 'Loading...',
      fail: 'The text could not be loaded. Check your connection, then try again.', retry: 'Try again', lang: 'EN | FR',
      tap: 'Tap to continue',
    },
    fr: {
      privacy: 'Politique de confidentialité', terms: "Conditions d'utilisation", step: (n) => `Étape ${n} sur 2`, back: 'Retour', cont: 'Continuer',
      hint: 'Faites défiler jusqu\'à la fin du texte pour continuer.', ready: 'Vous pouvez continuer.',
      check: "J'ai lu et j'accepte les conditions d'utilisation.", accept: 'Accepter et entrer', loading: 'Chargement...',
      fail: 'Le texte n\'a pas pu être chargé. Vérifiez votre connexion, puis réessayez.', retry: 'Réessayer', lang: 'FR | EN',
      tap: 'Touchez pour continuer',
    },
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const css = document.createElement('style');
  css.textContent = `
html.gate-on, html.gate-on body { overflow: hidden; }
#gate { position: fixed; inset: 0; z-index: 9999; display: flex; flex-direction: column; color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background: radial-gradient(120% 80% at 50% 38%, #0b3a8f 0%, #06245f 55%, #04163d 100%); transition: opacity .6s ease, transform .6s ease; }
#gate.out { opacity: 0; transform: scale(1.04); pointer-events: none; }
.gt-lang { position: absolute; top: max(12px, env(safe-area-inset-top)); right: 14px; z-index: 3; border: 1.5px solid #f6be43; background: rgba(6,36,95,.5); color: #fff; border-radius: 999px; padding: 6px 14px; font: inherit; font-size: .85rem; font-weight: 600; cursor: pointer; }
.gt-splash { flex: 1; position: relative; overflow: hidden; }
.gt-art { position: absolute; bottom: 0; left: 50%; width: min(100vw, calc(100vh * .5629)); aspect-ratio: 800 / 1421; container-type: inline-size; background: url(/img/welcome-bg.jpg) center / 100% 100% no-repeat; transform: translateX(-50%); animation: gt-appear 1.8s ease-out both; }
.gt-art::before { content: ''; position: absolute; left: 0; right: 0; top: -40vh; height: calc(40vh + 14cqw); z-index: 0; pointer-events: none; background: linear-gradient(180deg, #06245f, #06245f calc(100% - 15cqw), rgba(6,36,95,0)); }
@keyframes gt-appear { from { opacity: 0; transform: translateX(-50%) scale(.93); } to { opacity: 1; transform: translateX(-50%) scale(1); } }
.gt-art > * { position: absolute; margin: 0; }
.gt-glow { left: 23%; top: 13%; width: 54%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, rgba(150,220,255,.55), transparent 68%); mix-blend-mode: screen; pointer-events: none; opacity: 0; animation: gt-bloom 2s ease-out .3s both, gt-pulse 4.5s ease-in-out 2.3s infinite; }
@keyframes gt-bloom { 0% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; } 100% { opacity: .35; transform: scale(1.05); } }
@keyframes gt-pulse { 0%, 100% { opacity: .18; transform: scale(1); } 50% { opacity: .6; transform: scale(1.06); } }
.gt-orbits { inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.gt-orbits ellipse { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.gt-orbits .base { stroke: rgba(255,214,120,.22); stroke-width: 1.2; animation: gt-base 4s ease-in-out infinite; }
.gt-orbits .comet { stroke: #ffe39a; stroke-width: 3.2; stroke-dasharray: 16 84; filter: drop-shadow(0 0 6px #f6be43) drop-shadow(0 0 12px rgba(246,190,67,.9)); animation: gt-run 6s linear infinite; }
.gt-orbits .comet.b { stroke-width: 2.2; stroke-dasharray: 10 90; animation-duration: 8.5s; animation-direction: reverse; }
.gt-orbits .comet.c { stroke-width: 2; stroke-dasharray: 12 88; animation-duration: 10s; }
@keyframes gt-run { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -100; } }
@keyframes gt-base { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
.gt-stars { inset: 0; pointer-events: none; }
.gt-stars i { position: absolute; width: var(--s); height: var(--s); border-radius: 50%; background: #ffd978; box-shadow: 0 0 10px 3px rgba(255,217,120,.8); opacity: 0; animation: gt-tw var(--t) ease-in-out var(--d) infinite; }
@keyframes gt-tw { 0%, 100% { opacity: 0; transform: scale(.4); } 50% { opacity: 1; transform: scale(1); } }
.gt-name { left: 0; right: 0; top: 45.6%; font-size: 11.1cqw; line-height: 1.1; font-weight: 800; letter-spacing: -.005em; text-shadow: 0 .6cqw 3cqw rgba(6,36,95,.5); animation: gt-slide 2.4s cubic-bezier(.2,.7,.2,1) 1.6s both; }
@keyframes gt-slide { from { transform: translateX(70vw); opacity: 0; } 60% { opacity: 1; } to { transform: none; opacity: 1; } }
.gt-bar { left: 13.8%; width: 72.4%; top: 54%; height: .35cqw; background: linear-gradient(90deg, transparent, #f6be43 30%, #ffe9a8 50%, #f6be43 70%, transparent); box-shadow: 0 0 2cqw rgba(246,190,67,.9); transform-origin: center; animation: gt-line 1.2s ease 3.8s both; }
@keyframes gt-line { from { transform: scaleX(0); opacity: 0; } to { transform: none; opacity: 1; } }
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
@media (prefers-reduced-motion: reduce) { #gate *, #gate { animation-duration: .01s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01s !important; } .gt-stars { display: none; } }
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
  const STARS = Array.from({ length: 26 }, () => `<i style="left:${(6 + Math.random() * 88).toFixed(1)}%;top:${(7 + Math.random() * 38).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--t:${(2 + Math.random() * 3).toFixed(1)}s;--d:${(Math.random() * 4).toFixed(1)}s"></i>`).join('');
  const ORB = (cx, cy, rx, ry, rot) => `transform="rotate(${rot} ${cx} ${cy})" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`;
  const ORBITS = [[405, 405, 350, 118, -14], [400, 420, 300, 95, -22], [410, 390, 330, 150, 12]].map((o, i) => `<ellipse class="base" ${ORB(...o)}/><ellipse class="comet${i === 1 ? ' b' : i === 2 ? ' c' : ''}" pathLength="100" ${ORB(...o)}/>`).join('');
  function paintSplash() {
    view = { name: 'splash' };
    const x = TX[lang];
    root.innerHTML = `
      <button class="gt-lang" data-g="lang" aria-label="Language">${x.lang}</button>
      <div class="gt-splash" data-g="tap">
        <div class="gt-art">
          <i class="gt-glow"></i>
          <svg class="gt-orbits" viewBox="0 0 800 1421" preserveAspectRatio="none" aria-hidden="true">
            ${ORBITS}
          </svg>
          <div class="gt-stars" aria-hidden="true">${STARS}</div>
          <h1 class="gt-name">Learning Local</h1>
          <i class="gt-bar"></i>
        </div>
        <div class="gt-links"><div><a data-g="doc" data-doc="privacy">${esc(x.privacy)}</a><a data-g="doc" data-doc="terms">${esc(x.terms)}</a></div><small>${esc(x.tap)}</small></div>
      </div>`;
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
    try { const el = await loadDoc(name); if (view.doc !== name) return; doc.innerHTML = langHtml(el); } catch { ok = false; }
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
})();
