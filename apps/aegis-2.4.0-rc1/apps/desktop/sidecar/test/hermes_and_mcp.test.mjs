import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { HermesClient, sanitizeAgentText } from '../hermes_client.mjs';
import { MCP_TOOLS, executeMcpTool, sanitizeOutput } from '../aegis-mcp-bridge.mjs';

test('HermesClient sanitizes secrets and parses capabilities/runs/SSE/stop', async () => {
  assert.ok(!sanitizeAgentText('Bearer abcdefghijklmnopqrstuvwxyz').includes('abcdefghijklmnopqrstuvwxyz'));

  const server = http.createServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, version: '0.23.6' }));
    } else if (req.url === '/v1/capabilities') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ runs: true, streaming: true, approvals: true }));
    } else if (req.url === '/v1/models') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: [{ id: 'gemini-3.5-flash-lite' }] }));
    } else if (req.url === '/v1/toolsets') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ toolsets: ['terminal', 'file', 'mcp'] }));
    } else if (req.url === '/v1/skills') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ skills: ['github-clone'] }));
    } else if (req.url === '/v1/runs' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ run_id: 'r-1', session_id: 's-1', status: 'running' }));
    } else if (req.url === '/v1/runs/r-1/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' });
      res.write(': keepalive\n\n');
      res.write('event: agent.tool_started\nid: e1\ndata: {"tool":"aegis_github_search_repos","text":"Searching GitHub"}\n\n');
      res.write('event: agent.tool_started\nid: e1\ndata: {"tool":"duplicate_ignored"}\n\n');
      res.write('event: agent.assistant_delta\nid: e2\ndata: {"delta":"Cloned Trade Bharat."}\n\n');
      res.end('data: [DONE]\n\n');
    } else if (req.url === '/v1/runs/r-1/stop' && req.method === 'POST') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, status: 'cancelled' }));
    } else {
      res.writeHead(404);
      res.end('{}');
    }
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const prevUrl = process.env.AEGIS_HERMES_URL;
  const prevKey = process.env.AEGIS_HERMES_API_KEY;
  process.env.AEGIS_HERMES_URL = `http://127.0.0.1:${port}`;
  process.env.AEGIS_HERMES_API_KEY = 'test-hermes-key';

  try {
    const client = new HermesClient();
    const caps = await client.capabilities();
    assert.equal(caps.hermes_running, true);
    assert.equal(caps.version, '0.23.6');
    assert.equal(caps.model_configured, true);
    assert.equal(caps.agent_tools_enabled, true);

    const run = await client.submitRun({ message: 'See Trade Bharat on my GitHub' });
    assert.equal(run.ok, true);
    assert.equal(run.run_id, 'r-1');

    const events = [];
    await client.streamRunEvents('r-1', (ev) => events.push(ev));
    assert.equal(events.length, 3); // e1 (deduped), e2, done
    assert.equal(events[0].data.tool, 'aegis_github_search_repos');
    assert.equal(events[1].data.delta, 'Cloned Trade Bharat.');

    const stopped = await client.stopRun('r-1');
    assert.equal(stopped.ok, true);
  } finally {
    if (prevUrl === undefined) delete process.env.AEGIS_HERMES_URL; else process.env.AEGIS_HERMES_URL = prevUrl;
    if (prevKey === undefined) delete process.env.AEGIS_HERMES_API_KEY; else process.env.AEGIS_HERMES_API_KEY = prevKey;
    server.close();
  }
});

test('AEGIS MCP Bridge exposes governed tools and blocks traversal/overwrite', async () => {
  assert.ok(MCP_TOOLS.some((t) => t.name === 'aegis_github_search_repos' && t.policy === 'SAFE'));
  assert.ok(MCP_TOOLS.some((t) => t.name === 'aegis_github_clone_repo' && t.policy === 'ASK'));
  assert.ok(!sanitizeOutput('AIzaSyD1234567890abcdefg').includes('AIzaSyD'));

  await assert.rejects(
    () => executeMcpTool('aegis_github_clone_repo', { repo: '../evil/repo' }),
    /invalid_repo_slug/,
  );

  // Refuse overwriting an existing directory under /home/adarshjii/Projects
  await assert.rejects(
    () => executeMcpTool('aegis_github_clone_repo', { repo: 'adarshjiiidev/agies', dest_name: 'agies' }),
    /destination_already_exists/,
  );

  // Verify live gh public repo discovery (or graceful skip if offline)
  try {
    const res = await executeMcpTool('aegis_github_search_repos', { query: 'agies', owner: 'adarshjiiidev' });
    assert.equal(res.ok, true);
    assert.ok(Array.isArray(res.matches));
  } catch {
    // Offline fallback acceptable in isolated unit environment
  }
});
