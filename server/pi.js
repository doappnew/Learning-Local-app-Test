'use strict';
// Thin client for the Pi Platform API. Secrets are never logged.

const PI_API = 'https://api.minepi.com/v2';

function createPiClient({ apiKey }) {
  async function call(pathname, { method = 'GET', body, bearer } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (bearer) headers.Authorization = `Bearer ${bearer}`;
    else headers.Authorization = `Key ${apiKey}`;
    const res = await fetch(PI_API + pathname, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { /* not JSON */ }
    if (!res.ok) {
      // Log only the route shape, status and Pi error code: this is what makes failures diagnosable.
      const route = pathname.replace(/\/payments\/[^/]+/, '/payments/{id}');
      console.error(`pi-api ${method} ${route} ${res.status} ${(data && (data.error || data.error_message)) || ''}`);
      const err = new Error('pi_api_error');
      err.status = res.status;
      err.code = data && data.error;
      // Pi's own message, short and scrubbed (no token, key or long id), to tell causes apart in the logs.
      err.piMessage = String((data && (data.error_message || data.message)) || '').replace(/[A-Za-z0-9_\-]{24,}/g, '[id]').replace(/\s+/g, ' ').slice(0, 120);
      throw err;
    }
    return data;
  }

  const enc = encodeURIComponent;
  return {
    me: (accessToken) => call('/me', { bearer: accessToken }),
    getPayment: (id) => call(`/payments/${enc(id)}`),
    approve: (id) => call(`/payments/${enc(id)}/approve`, { method: 'POST' }),
    complete: (id, txid) => call(`/payments/${enc(id)}/complete`, { method: 'POST', body: { txid } }),
    cancel: (id) => call(`/payments/${enc(id)}/cancel`, { method: 'POST' }),
    // App-to-user payments (Testnet test-receive). Body shape: { payment: {...} } first, flat as a fallback (see testreceive.js).
    createA2U: (body) => call('/payments', { method: 'POST', body }),
    incompleteServer: () => call('/payments/incomplete_server_payments'),
  };
}

module.exports = { createPiClient };
