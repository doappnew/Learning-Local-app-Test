'use strict';
// Owner space (admin only): subscription prices, instructions to the tutor, teacher names, module pictures, subscribers.
(() => {
  let C = null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const val = (id) => ($(id) ? $(id).value : '');
  const PLAN_FR = { intensive: 'Intensive', steady: 'Régulière', relaxed: 'Détendue' };
  const DOMAIN_FR = {
    'Languages': 'Langues', 'Math & Science': 'Maths et sciences', 'Technology & Coding': 'Technologie et programmation',
    'Business & Finance': 'Commerce et finance', 'Arts & Music': 'Arts et musique', 'Trades & Skills': 'Métiers et savoir-faire',
    'Exam Prep': 'Préparation aux examens', 'Kids & School': 'Enfants et école', 'Health & Wellness': 'Santé et bien-être',
    'Teaching & Mentoring': 'Enseigner et accompagner', 'Other': 'Autres',
  };
  let S = null; let rid = 0;

  async function page() {
    const my = ++rid;
    if (!C.state.user || !C.state.user.admin) { C.view().innerHTML = '<p class="muted">Accès réservé au propriétaire.</p>'; return; }
    C.loading();
    try {
      const [s, subs, rep] = await Promise.all([C.api('/academy/admin/settings'), C.api('/academy/admin/subscriptions'), C.api('/academy/admin/reports')]);
      if (my !== rid) return;
      S = s;
      const courses = (await C.api('/academy/catalog')).domains.flatMap((d) => d.courses);
      C.view().innerHTML = `<h1>Espace propriétaire</h1>
        <p class="muted">Ici vous gérez les prix, les consignes de l'IA, les enseignants virtuels, les images et les abonnés.</p>

        <details class="card" open><summary><strong>1. Prix des formules</strong></summary>
          <p class="hint">Les nouveaux prix s'appliquent aux <b>nouveaux</b> abonnements. Les élèves qui ont déjà payé gardent leur tarif.</p>
          ${s.plans.map((p) => `<div class="field-sec"><b>${esc(PLAN_FR[p.id] || p.id)}</b>
            <label>Prix en Pi<input id="pl-${p.id}-price" type="number" step="0.1" min="0.1" value="${esc(p.price_pi)}"></label>
            <label>Durée (jours)<input id="pl-${p.id}-days" type="number" min="1" max="365" value="${esc(p.days)}"></label>
            <label>Messages maximum par jour<input id="pl-${p.id}-cap" type="number" min="5" max="5000" value="${esc(p.daily_cap)}"></label></div>`).join('')}
          <button class="btn" data-action="adm-save-plans">Enregistrer les prix</button></details>

        <details class="card"><summary><strong>2. Consignes à l'IA</strong></summary>
          <p class="hint">Vos consignes sont ajoutées au professeur. Elles ne remplacent jamais les règles d'honnêteté, de sécurité et de protection des mineurs.</p>
          <label>Pour tous les cours<textarea id="ai-global" rows="4" maxlength="1500">${esc(s.ai.global)}</textarea></label>
          ${s.domains.map((d, i) => `<label>${esc(DOMAIN_FR[d] || d)}<textarea id="ai-d-${i}" rows="3" maxlength="1500">${esc(s.ai.domains[d] || '')}</textarea></label>`).join('')}
          <button class="btn" data-action="adm-save-ai">Enregistrer les consignes</button></details>

        <details class="card"><summary><strong>3. Enseignants virtuels</strong></summary>
          <p class="hint">Un prénom par domaine. Il est toujours présenté comme « enseignant virtuel ».</p>
          ${s.domains.map((d, i) => `<label>${esc(DOMAIN_FR[d] || d)}<input id="tc-${i}" maxlength="30" value="${esc(s.teachers[d])}"></label>`).join('')}
          <button class="btn" data-action="adm-save-teachers">Enregistrer les prénoms</button></details>

        <details class="card"><summary><strong>4. Images des modules</strong></summary>
          <p class="hint">Choisissez une image (photo, JPG ou PNG). Elle est réduite automatiquement. N'utilisez que des images dont vous avez le droit.</p>
          ${s.image_keys.map((k, i) => `<div class="field-sec"><b>${esc(DOMAIN_FR[s.domains[i]] || k)}</b>
            ${s.custom_images[k] ? '<span class="muted"> · image personnalisée</span>' : ''}
            <input type="file" accept="image/*" data-adm-img="${esc(k)}">
            ${s.custom_images[k] ? `<button class="btn small alt" data-action="adm-img-reset" data-key="${esc(k)}">Revenir à l'image d'origine</button>` : ''}</div>`).join('')}</details>

        <details class="card"><summary><strong>5. Abonnés (${subs.paid} payés · ${esc(subs.total_pi)} Pi)</strong></summary>
          <p class="hint">Offrir un abonnement (test, aide, cadeau) :</p>
          <label>Nom d'utilisateur Pi<input id="gr-user" maxlength="60" placeholder="ex. monelève"></label>
          <label>Cours<select id="gr-course">${courses.map((c) => `<option value="${esc(c.id)}">${esc(c.title.fr || c.title.en)}</option>`).join('')}</select></label>
          <label>Formule<select id="gr-plan">${s.plans.map((p) => `<option value="${esc(p.id)}">${esc(PLAN_FR[p.id])}</option>`).join('')}</select></label>
          <button class="btn" data-action="adm-grant">Offrir l'abonnement</button>
          ${subs.subscriptions.map((x) => `<div class="meta"><span>@${esc(x.username)} · ${esc(x.course_id)}</span><span>${esc(PLAN_FR[x.plan_id] || x.plan_id)} · ${esc(x.price_pi)} Pi · ${esc(x.status)}</span></div>`).join('') || '<p class="muted">Aucun abonné pour le moment.</p>'}</details>

        <details class="card"><summary><strong>6. Signalements (${rep.reports.length})</strong></summary>
          ${rep.reports.map((x) => `<div class="card"><div class="meta"><span>${esc(x.course_id)} · unité ${esc(x.unit_index + 1)}</span></div>
            <p style="white-space:pre-wrap">${esc(x.note || '(sans note)')}</p><p class="muted" style="white-space:pre-wrap">${esc(String(x.content).slice(0, 600))}</p></div>`).join('') || '<p class="muted">Aucun signalement.</p>'}</details>
        <div id="adm-test"></div>`;
      if (window.LLTest) window.LLTest.mountAdmin(document.getElementById('adm-test'));
      document.querySelectorAll('[data-adm-img]').forEach((el) => el.addEventListener('change', () => uploadImage(el)));
    } catch { if (my === rid) C.failed(); }
  }

  async function save(body, okMsg) {
    try { await C.api('/academy/admin/settings', { method: 'PUT', body }); C.toast(okMsg); } catch (e) { C.toast(e.code === 'plan_invalid' ? 'Valeurs invalides (prix ≥ 0,1 ; durée 1-365 ; messages 5-5000).' : e.code === 'teacher_invalid' ? 'Prénom invalide (lettres seulement).' : 'Échec de l\'enregistrement.', true); }
  }

  // Resize a picked photo in the browser (max 1200 px wide, JPEG) so it stays small and uniform.
  function resize(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const w = Math.min(1200, img.naturalWidth); const h = Math.round(img.naturalHeight * (w / img.naturalWidth));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url); resolve(cv.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad_image')); };
      img.src = url;
    });
  }
  async function uploadImage(input) {
    const f = input.files && input.files[0]; if (!f) return;
    try {
      const data = await resize(f);
      await C.api(`/academy/admin/images/${encodeURIComponent(input.dataset.admImg)}`, { method: 'PUT', body: { data } });
      C.toast('Image enregistrée.'); window.LLAcademy && window.LLAcademy.resetCache && window.LLAcademy.resetCache(); page();
    } catch { C.toast('Image refusée (trop lourde ou illisible).', true); }
  }

  function init(ctx) {
    C = ctx;
    const a = C.actions;
    a['adm-save-plans'] = () => {
      const plans = {};
      for (const p of S.plans) plans[p.id] = { price_pi: Number(val(`pl-${p.id}-price`)), days: Number(val(`pl-${p.id}-days`)), daily_cap: Number(val(`pl-${p.id}-cap`)) };
      save({ plans }, 'Prix enregistrés.');
    };
    a['adm-save-ai'] = () => {
      const domains = {}; S.domains.forEach((d, i) => { domains[d] = val(`ai-d-${i}`); });
      save({ ai: { global: val('ai-global'), domains } }, 'Consignes enregistrées.');
    };
    a['adm-save-teachers'] = () => {
      const teachers = {}; S.domains.forEach((d, i) => { teachers[d] = val(`tc-${i}`); });
      save({ teachers }, 'Prénoms enregistrés.');
    };
    a['adm-img-reset'] = async (el) => {
      try { await C.api(`/academy/admin/images/${encodeURIComponent(el.dataset.key)}`, { method: 'DELETE' }); C.toast('Image d\'origine rétablie.'); window.LLAcademy && window.LLAcademy.resetCache && window.LLAcademy.resetCache(); page(); } catch { C.toast('Échec.', true); }
    };
    a['adm-grant'] = async () => {
      try {
        await C.api('/academy/admin/grant', { method: 'POST', body: { username: val('gr-user'), courseId: val('gr-course'), planId: val('gr-plan') } });
        C.toast('Abonnement offert.'); page();
      } catch (e) { C.toast(e.status === 404 ? 'Utilisateur introuvable (il doit s\'être connecté une fois).' : 'Échec.', true); }
    };
  }

  window.LLAdmin = { init, page };
})();
