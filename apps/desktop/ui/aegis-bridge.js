// AEGIS addition (not part of upstream Jarvis). Live AEGIS state, no secrets in browser, same-origin.
(() => {
  window.AEGIS = window.AEGIS || {};
  const base = (window.AEGIS.apiBase || location.origin).replace(/\/$/, '');
  let csrf = null;
  async function api(path, opts = {}) {
    const method = (opts.method || 'GET').toUpperCase();
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    if (method !== 'GET' && method !== 'HEAD' && csrf) headers['x-csrf-token'] = csrf;
    const res = await fetch(base + '/api/v1' + path, { credentials: 'same-origin', ...opts, headers, method });
    if (!res.ok) throw new Error('AEGIS ' + res.status + ' ' + path);
    return res.json();
  }
  window.AEGIS.api = api;
  window.AEGIS.login = async (token) => { const r = await api('/auth/login', { method: 'POST', body: JSON.stringify({ token }) }); csrf = r.csrf_token; return r; };
  window.AEGIS.refresh = async () => { try { window.AEGIS.health = await api('/health'); } catch (e) { window.AEGIS.health = { ok: false, error: String(e) }; } return window.AEGIS.health; };
})();
