'use strict';
// Records, once per user and per version of the legal texts, that the person accepted the privacy policy and the terms of use.
// The page shows the texts before sign-in; this route only keeps the proof after sign-in.
const VERSION_RE = /^\d{4}-\d{2}-\d{2}$/;

function mountConsent({ app, q, requireAuth, writeLimiter, ah, HttpError }) {
  app.post('/api/consent', requireAuth, writeLimiter, ah(async (req, res) => {
    const version = req.body && req.body.version;
    if (typeof version !== 'string' || !VERSION_RE.test(version)) throw new HttpError(400, 'version_invalid');
    const lang = req.body.lang === 'fr' ? 'fr' : 'en';
    await q('insert into legal_acceptances (user_id, version, lang) values ($1, $2, $3) on conflict (user_id, version) do nothing', [req.user.id, version, lang]);
    res.json({ ok: true });
  }));
}
module.exports = { mountConsent };
