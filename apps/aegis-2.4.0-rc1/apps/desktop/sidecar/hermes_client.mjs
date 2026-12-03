// Governed Hermes Agent Client for AEGIS Sidecar.
// Connects exclusively over loopback HTTP (127.0.0.1:8642 or 8770/api/v1/hermes).
// Reads API_SERVER_KEY from ~/.config/aegis/hermes.env (0600) server-side only.
// Never exposes credentials, tokens, or raw secrets to frontend/QML/logs.

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERMES_ENV_PATH = path.join(os.homedir(), '.config', 'aegis', 'hermes.env');
const SECRET_RE = /(sk-[A-Za-z0-9_-]{10,}|AIza[A-Za-z0-9_-]{16,}|gh[po]_[A-Za-z0-9]{10,}|Bearer\s+[A-Za-z0-9._-]{12,})/gi;

export function sanitizeAgentText(text, maxLen = 8000) {
  const s = String(text ?? '').replace(SECRET_RE, '[REDACTED]');
  return s.length > maxLen ? s.slice(0, maxLen) + '...[truncated]' : s;
}

export function loadHermesEnv() {
  let url = process.env.AEGIS_HERMES_URL || 'http://127.0.0.1:8642';
  let key = (process.env.AEGIS_HERMES_API_KEY || '').trim();
  try {
    if (fs.existsSync(HERMES_ENV_PATH)) {
      for (const raw of fs.readFileSync(HERMES_ENV_PATH, 'utf8').split('\n')) {
        const line = raw.trim();
        if (!line || line.startsWith('#') || !line.includes('=')) continue;
        const idx = line.indexOf('=');
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
        if (k === 'API_SERVER_KEY' && !key) key = v;
        if (k === 'API_SERVER_URL' && !process.env.AEGIS_HERMES_URL) url = v;
      }
    }
  } catch { /* ignore */ }
  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(parsed.hostname)) {
    throw new Error('hermes_url_must_be_loopback');
  }
  return { url: url.replace(/\/$/, ''), key };
}

function requestJson(baseUrl, key, method, urlPath, body = null, timeoutMs = 15_000) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + urlPath);
    const payload = body == null ? null : JSON.stringify(body);
    const req = http.request(url, {
      method,
      family: 4,
      timeout: timeoutMs,
      headers: {
        Accept: 'application/json',
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...(key ? { Authorization: `Bearer ${key}` } : {}),
      },
    }, (res) => {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { if (raw.length < 2_000_000) raw += c; });
      res.on('end', () => {
        let parsed = null;
        try { parsed = raw ? JSON.parse(raw) : null; } catch { parsed = { raw }; }
        resolve({ status: res.statusCode || 500, data: parsed });
      });
    });
    req.on('timeout', () => req.destroy(new Error('hermes_timeout')));
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

export class HermesClient {
  constructor({ emitEvent = () => {} } = {}) {
    this.emitEvent = emitEvent;
  }

  async capabilities() {
    const { url, key } = loadHermesEnv();
    const report = {
      hermes_url: url,
      api_key_configured: Boolean(key),
      hermes_running: false,
      api_available: false,
      model_configured: false,
      agent_tools_enabled: false,
      version: null,
      models: [],
      toolsets: [],
      skills: [],
      capabilities: {},
    };
    const endpoints = [
      ['/health', 'health'],
      ['/v1/capabilities', 'capabilities'],
      ['/v1/models', 'models'],
      ['/v1/toolsets', 'toolsets'],
      ['/v1/skills', 'skills'],
    ];
    for (const [ep, target] of endpoints) {
      try {
        const r = await requestJson(url, key, 'GET', ep, null, 4000);
        if (r.status === 200 && r.data) {
          if (target === 'health') {
            report.hermes_running = true;
            report.api_available = true;
            report.version = r.data.version || null;
          } else if (target === 'capabilities') {
            report.capabilities = r.data;
          } else if (target === 'models') {
            const models = r.data.data || r.data.models || [];
            report.models = models;
            report.model_configured = models.length > 0;
          } else if (target === 'toolsets') {
            const ts = r.data.toolsets || r.data.data || [];
            report.toolsets = ts;
            report.agent_tools_enabled = ts.length > 0;
          } else if (target === 'skills') {
            report.skills = r.data.skills || r.data.data || [];
          }
        }
      } catch { /* probe next endpoint */ }
    }
    return report;
  }

  async submitRun({ sessionId, message, model = null, idempotencyKey = null }) {
    const { url, key } = loadHermesEnv();
    const payload = {
      session_id: sessionId || undefined,
      input: String(message || '').trim(),
      ...(model ? { model } : {}),
      ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
    };
    const r = await requestJson(url, key, 'POST', '/v1/runs', payload, 20_000);
    if (r.status >= 400) {
      return { ok: false, status: r.status, error: sanitizeAgentText(r.data?.detail || r.data?.error || `HTTP ${r.status}`) };
    }
    return {
      ok: true,
      run_id: r.data?.run_id || r.data?.id,
      session_id: r.data?.session_id || sessionId || null,
      status: r.data?.status || 'running',
      raw: r.data,
    };
  }

  async getRun(runId) {
    const { url, key } = loadHermesEnv();
    const r = await requestJson(url, key, 'GET', `/v1/runs/${encodeURIComponent(runId)}`, null, 8000);
    if (r.status >= 400) return { ok: false, error: `HTTP ${r.status}` };
    return { ok: true, ...r.data };
  }

  async stopRun(runId) {
    const { url, key } = loadHermesEnv();
    const r = await requestJson(url, key, 'POST', `/v1/runs/${encodeURIComponent(runId)}/stop`, {}, 8000);
    return { ok: r.status < 400, status: r.status, data: r.data };
  }

  async resolveApproval(runId, approvalId, decision) {
    const { url, key } = loadHermesEnv();
    const r = await requestJson(url, key, 'POST', `/v1/runs/${encodeURIComponent(runId)}/approval`, {
      approval_id: approvalId,
      decision,
      approved: decision === 'approve',
    }, 8000);
    return { ok: r.status < 400, status: r.status, data: r.data };
  }

  async streamRunEvents(runId, onEvent, signal = undefined) {
    const { url, key } = loadHermesEnv();
    return new Promise((resolve, reject) => {
      const target = new URL(`${url}/v1/runs/${encodeURIComponent(runId)}/events`);
      const seen = new Set();
      let curEvent = 'message';
      let curId = '';
      let dataParts = [];
      let buf = '';

      const flush = () => {
        if (!dataParts.length) { curEvent = 'message'; curId = ''; return; }
        const raw = dataParts.join('\n').trim();
        dataParts = [];
        if (raw === '[DONE]') {
          onEvent({ event: 'done', id: curId, data: {} });
          curEvent = 'message'; curId = '';
          return;
        }
        let parsed;
        try { parsed = JSON.parse(raw); } catch { parsed = { raw: sanitizeAgentText(raw, 1000) }; }
        if (!curId || !seen.has(curId)) {
          if (curId) seen.add(curId);
          onEvent({ event: curEvent || 'message', id: curId, data: parsed });
        }
        curEvent = 'message'; curId = '';
      };

      const req = http.request(target, {
        method: 'GET',
        family: 4,
        signal,
        headers: {
          Accept: 'text/event-stream',
          ...(key ? { Authorization: `Bearer ${key}` } : {}),
        },
      }, (res) => {
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          buf += chunk;
          let nl;
          while ((nl = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, nl).replace(/\r$/, '');
            buf = buf.slice(nl + 1);
            if (line === '') { flush(); continue; }
            if (line.startsWith(':')) continue;
            if (line.startsWith('event:')) curEvent = line.slice(6).trim();
            else if (line.startsWith('id:')) curId = line.slice(3).trim();
            else if (line.startsWith('data:')) dataParts.push(line.slice(5).trimStart());
          }
        });
        res.on('end', () => { flush(); resolve({ ok: true }); });
      });
      req.on('error', reject);
      req.end();
    });
  }
}
