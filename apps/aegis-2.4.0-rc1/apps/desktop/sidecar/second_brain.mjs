// Governed Personal Second-Brain & Memory Adapter for AEGIS Sidecar.
// Uses the existing FastAPI authority (127.0.0.1:8770 /api/v1/memory) — NEVER
// creates a second memory database. Never stores secrets as memory.

const SECRET_RE = /(sk-[A-Za-z0-9]{12,}|AIza[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{12,}|xoxb-[A-Za-z0-9-]{12,}|-----BEGIN .*PRIVATE KEY-----|\b(api_key|password|secret|token)\s*=)/i;

export function containsSecret(text) {
  return SECRET_RE.test(String(text || ''));
}

export class SecondBrainAdapter {
  constructor(httpJson) {
    this.httpJson = httpJson;
  }

  async remember({ content, kind = 'preference', provenance = { source: 'user_explicit', channel: 'jarvis-popup' }, trust = 'trusted_user', retention = 'until_deleted' }) {
    const clean = String(content || '').trim();
    if (!clean) throw new Error('empty_memory_content');
    if (containsSecret(clean)) {
      throw new Error('blocked_secret_in_memory: secrets/tokens/passwords cannot be stored in personal memory');
    }
    return this.httpJson('POST', '/api/v1/memory', {
      kind,
      content: clean.slice(0, 1000),
      provenance: typeof provenance === 'object' && provenance ? provenance : { source: String(provenance) },
      trust,
      retention,
    });
  }

  async search(query = '', includeCandidates = false, limit = 20) {
    const qs = new URLSearchParams({
      q: String(query || ''),
      include_candidates: String(Boolean(includeCandidates)),
      limit: String(Math.min(50, Math.max(1, Number(limit) || 20))),
    });
    return this.httpJson('GET', `/api/v1/memory?${qs.toString()}`);
  }

  async compileContext(query) {
    const qs = new URLSearchParams({ q: String(query || 'general') });
    return this.httpJson('GET', `/api/v1/memory/context?${qs.toString()}`);
  }

  async approve(memoryId) {
    return this.httpJson('POST', `/api/v1/memory/${encodeURIComponent(memoryId)}/review`, {
      decision: 'approve',
    });
  }

  async reject(memoryId) {
    return this.httpJson('POST', `/api/v1/memory/${encodeURIComponent(memoryId)}/review`, {
      decision: 'reject',
    });
  }

  async correct(memoryId, correctedContent) {
    const clean = String(correctedContent || '').trim();
    if (!clean) throw new Error('empty_correction');
    if (containsSecret(clean)) {
      throw new Error('blocked_secret_in_memory');
    }
    return this.httpJson('POST', `/api/v1/memory/${encodeURIComponent(memoryId)}/review`, {
      decision: 'correct',
      corrected_content: clean.slice(0, 1000),
    });
  }

  async forget(memoryId) {
    return this.httpJson('DELETE', `/api/v1/memory/${encodeURIComponent(memoryId)}`);
  }

  async projects() {
    return this.httpJson('GET', '/api/v1/projects');
  }

  async agents() {
    return this.httpJson('GET', '/api/v1/agents');
  }

  async providers() {
    return this.httpJson('GET', '/api/v1/providers');
  }

  async upsertProvider(providerId, config) {
    return this.httpJson('PUT', `/api/v1/providers/${encodeURIComponent(providerId)}`, config);
  }

  async setProviderSecret(providerId, value) {
    // Secret is sent in JSON body to server-side SecretStore; never logged or returned.
    return this.httpJson('POST', `/api/v1/providers/${encodeURIComponent(providerId)}/secret`, { value: String(value || '') });
  }

  async providerHealth(providerId) {
    return this.httpJson('GET', `/api/v1/providers/${encodeURIComponent(providerId)}/health`);
  }

  async providerModels(providerId) {
    return this.httpJson('GET', `/api/v1/providers/${encodeURIComponent(providerId)}/models`);
  }

  async listChatSessions() {
    return this.httpJson('GET', '/api/v1/chat/sessions');
  }

  async getChatMessages(sessionId) {
    return this.httpJson('GET', `/api/v1/chat/sessions/${encodeURIComponent(sessionId)}/messages`);
  }

  async sendChatMessage({ sessionId = null, providerId = null, model = null, message, externalOk = false }) {
    return this.httpJson('POST', '/api/v1/chat/message', {
      session_id: sessionId,
      provider_id: providerId,
      model,
      message: String(message || '').slice(0, 8000),
      external_ok: Boolean(externalOk),
    });
  }
}
