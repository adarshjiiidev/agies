// AEGIS addition (not part of upstream Jarvis). Provides live AEGIS state without
// removing any Jarvis behavior. No secrets in the browser. Same-origin API.
(() => {
  window.AEGIS = window.AEGIS || {};
  const base = (window.AEGIS.apiBase || location.origin).replace(/\/$/, '');
  async function api(path, opts = {}) {
    const res = await fetch(base + '/api/v1' + path, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    if (!res.ok) throw new Error('AEGIS ' + res.status + ' ' + path);
    return res.json();
  }
  window.AEGIS.api = api;
  // expose truthful health; never fabricate
  window.AEGIS.refresh = async () => {
    try { window.AEGIS.health = await api('/health'); } catch (e) { window.AEGIS.health = { ok: false, error: String(e) }; }
    return window.AEGIS.health;
  };
})();
