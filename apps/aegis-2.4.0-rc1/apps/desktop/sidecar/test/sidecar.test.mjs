import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.resolve(here, '..', 'aegis-sidecar.mjs');

function startAuthority() {
  const calls = [];
  const server = http.createServer((req, res) => {
    calls.push({ method: req.method, url: req.url, auth: Boolean(req.headers.authorization) });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, path: req.url }));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, calls, port: server.address().port })));
}

async function startSidecar(port, dataDir) {
  const child = spawn(process.execPath, [script], {
    env: { ...process.env, AEGIS_API_URL: `http://127.0.0.1:${port}`, AEGIS_DATA_DIR: dataDir },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const lines = [];
  let buffer = '';
  child.stdout.on('data', (d) => {
    buffer += d.toString();
    let i; while ((i = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, i); buffer = buffer.slice(i + 1);
      if (line.trim()) { try { lines.push(JSON.parse(line)); } catch {} }
    }
  });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d.toString(); });
  const waitFor = async (pred, ms = 5000) => {
    const t = Date.now();
    while (Date.now() - t < ms) {
      const v = lines.find(pred);
      if (v) return v;
      await new Promise((r) => setTimeout(r, 20));
    }
    throw new Error('timeout waiting for sidecar line; stderr=' + stderr.slice(0, 200));
  };
  const request = async (msg) => {
    const id = msg.id || `t-${Math.random().toString(16).slice(2)}`;
    child.stdin.write(JSON.stringify({ ...msg, id }) + '\n');
    return waitFor((l) => l.type === 'response' && l.id === id);
  };
  await waitFor((l) => l.event === 'ready');
  return { child, lines, request, waitFor, stderr: () => stderr };
}

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aegis-sidecar-test-'));
  fs.mkdirSync(path.join(dir, 'secrets'), { recursive: true, mode: 0o700 });
  fs.writeFileSync(path.join(dir, 'secrets', 'admin.token'), 'test-only-token', { mode: 0o600 });
  return dir;
}

test('stdio protocol: ready, health, tool catalog, correlation, cancellation, shutdown', async () => {
  const { server, calls, port } = await startAuthority();
  const dataDir = setup();
  const sc = await startSidecar(port, dataDir);
  try {
    const h = await sc.request({ type: 'request', method: 'health', params: {}, correlation_id: 'c-health' });
    assert.equal(h.ok, true);
    assert.equal(h.result.token_present, true);
    assert.equal(h.result.no_tcp_listener, true);
    assert.equal(h.correlation_id, 'c-health');

    const tools = await sc.request({ type: 'request', method: 'tools/list', params: {} });
    assert.equal(tools.ok, true);
    assert.ok(tools.result.tools.length >= 5);
    assert.ok(tools.result.tools.every((t) => t.risk === 'SAFE' || t.risk === 'ASK'));

    const before = calls.length;
    const denied = await sc.request({ type: 'request', method: 'tools/call', params: { name: 'aegis.memory.context', arguments: {} } });
    assert.equal(denied.ok, false);
    assert.equal(denied.error, 'approval_required');
    assert.equal(denied.result.no_execution, true);
    assert.equal(calls.length, before, 'unapproved tool made no authority request');

    const safe = await sc.request({ type: 'request', method: 'tools/call', params: { name: 'aegis.health', arguments: {} }, correlation_id: 'c-tool' });
    assert.equal(safe.ok, true);
    assert.equal(safe.result.untrusted, true);
    assert.ok(calls.some((c) => c.url === '/api/v1/health' && c.auth));

    const cancel = await sc.request({ type: 'request', method: 'cancel', params: { id: 'nonexistent' } });
    assert.equal(cancel.result.cancelled, false);

    const bad = await sc.request({ type: 'request', method: 'run_shell', params: {} });
    assert.equal(bad.ok, false);
    assert.match(bad.error, /allowlist/);

    // Malformed JSON is ignored without crashing the sidecar.
    sc.child.stdin.write('{bad json\n');
    // Oversized line (>1 MiB) is rejected with protocol_error without crashing.
    sc.child.stdin.write('"' + 'x'.repeat(1_050_000) + '"\n');
    await sc.waitFor((l) => l.event === 'protocol_error' && l.error === 'oversized_message');
    const stillAlive = await sc.request({ type: 'request', method: 'health', params: {} });
    assert.equal(stillAlive.ok, true);

    assert.ok(sc.lines.some((l) => l.event === 'tool_start' && l.correlation_id === 'c-tool'));
    assert.ok(sc.lines.some((l) => l.event === 'tool_end' && l.correlation_id === 'c-tool'));
    assert.ok(!sc.stderr().includes('test-only-token'), 'token never printed');
  } finally {
    sc.child.stdin.write(JSON.stringify({ type: 'shutdown' }) + '\n');
    await new Promise((r) => sc.child.once('exit', r));
    server.close();
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
