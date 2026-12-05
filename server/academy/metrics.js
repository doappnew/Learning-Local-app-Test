'use strict';
// Counters only (no content): AI quota errors seen in the last hour, used by the owner's health panel.
const HOUR = 3600_000; let hits = [];
const prune = () => { const lim = Date.now() - HOUR; hits = hits.filter((t) => t > lim); };
module.exports = {
  noteAiError(err) { if (err && err.status === 429) { hits.push(Date.now()); prune(); } },
  quota429LastHour() { prune(); return hits.length; },
  reset() { hits = []; },
};
