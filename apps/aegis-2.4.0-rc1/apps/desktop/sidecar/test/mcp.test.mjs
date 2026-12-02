import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpSupervisor } from '../mcp-supervisor.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(here, 'fixtures', 'mcp-fixture-server.mjs');

test('MCP supervisor: registration, allowlist, handshake, authorization, cancel, timeout, stop', async () => {
  const sup = new McpSupervisor([process.execPath]);

  // Rejects unallowlisted executable & wildcard paths
  assert.throws(() => sup.registerServer({ id: 'bad', executable: '/bin/sh', args: [] }), /allowlist/);
  assert.throws(() => sup.registerServer({ id: 'wild', executable: '/usr/bin/*', args: [] }), /non-wildcard/);

  // Disabled by default
  sup.registerServer({
    id: 'fixture-disabled',
    executable: process.execPath,
    args: [fixture],
    toolAllowlist: ['echo_safe'],
    enabled: false,
  });
  await assert.rejects(() => sup.startServer('fixture-disabled'), /disabled by policy/);

  // Enabled registered server
  sup.registerServer({
    id: 'fixture',
    name: 'Deterministic Fixture',
    executable: process.execPath,
    args: [fixture],
    toolAllowlist: ['echo_safe', 'slow_tool'],
    enabled: true,
  });

  await sup.startServer('fixture');
  const list = sup.listServers();
  const entry = list.find((s) => s.id === 'fixture');
  assert.equal(entry.running, true);
  assert.equal(entry.healthy, true);
  assert.equal(entry.discoveredTools.length, 2);

  // Unlisted tool denied
  await assert.rejects(() => sup.callTool('fixture', 'unlisted_tool', {}, { approved: true }), /not in server allowlist/);

  // Unapproved call denied
  await assert.rejects(() => sup.callTool('fixture', 'echo_safe', { text: 'hi' }, { approved: false }), /approval_required/);

  // Approved call succeeds and tags untrusted
  const ok = await sup.callTool('fixture', 'echo_safe', { text: 'hello' }, { approved: true });
  assert.equal(ok.untrusted, true);
  assert.equal(ok.result.echoed, 'hello');

  // Timeout & cancellation
  await assert.rejects(() => sup.callTool('fixture', 'slow_tool', {}, { approved: true, timeoutMs: 50 }), /timed out/);
  const ac = new AbortController();
  const p = sup.callTool('fixture', 'slow_tool', {}, { approved: true, signal: ac.signal });
  ac.abort();
  await assert.rejects(() => p, /cancelled/);

  await sup.stopServer('fixture');
  assert.equal(sup.listServers().find((s) => s.id === 'fixture').running, false);
});
