#!/usr/bin/env node
// AEGIS MCP Capability Bridge (stdio JSON-RPC 2.0)
// Every tool call (JSON-RPC tools/call, sidecar mcp.bridge_call, or test harness)
// passes through the central authorizeAndExecute() boundary in mcp_auth_store.mjs.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  DEFAULT_PROJECTS_ROOT,
  GovernanceStore,
  authorizeAndExecute,
} from './mcp_auth_store.mjs';

const defaultExecFileAsync = promisify(execFile);
const API = (process.env.AEGIS_API_URL || 'http://127.0.0.1:8770').replace(/\/$/, '');
const DATA = process.env.AEGIS_DATA_DIR || '/home/adarshjii/Projects/agies/.aegis';
const TOKEN_FILE = path.join(DATA, 'secrets', 'admin.token');
const MAX_OUT = 8000;
const SECRET_RE = /(sk-[A-Za-z0-9_-]{10,}|AIza[A-Za-z0-9_-]{16,}|gh[po]_[A-Za-z0-9]{10,}|Bearer\s+[A-Za-z0-9._-]{12,})/gi;

export function sanitizeOutput(val) {
  const s = typeof val === 'string' ? val : JSON.stringify(val);
  const clean = s.replace(SECRET_RE, '[REDACTED]');
  return clean.length > MAX_OUT ? clean.slice(0, MAX_OUT) + '...[truncated]' : clean;
}

function adminToken() {
  try { return fs.readFileSync(TOKEN_FILE, 'utf8').trim(); } catch { return ''; }
}

function httpJson(method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API + urlPath);
    if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1') {
      reject(new Error('authority must be loopback http'));
      return;
    }
    const payload = body == null ? null : JSON.stringify(body);
    const tok = adminToken();
    const req = http.request(url, {
      method,
      timeout: 15_000,
      headers: {
        Accept: 'application/json',
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
      },
    }, (res) => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { if (data.length < 500_000) data += c; });
      res.on('end', () => {
        let parsed = null;
        try { parsed = data ? JSON.parse(data) : null; } catch { parsed = { raw: data }; }
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${sanitizeOutput(parsed)}`));
        } else {
          resolve(parsed);
        }
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

export const MCP_TOOLS = [
  {
    name: 'aegis_status',
    policy: 'SAFE',
    description: 'Inspect AEGIS API health and system resource status.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'aegis_fs_list',
    policy: 'SAFE',
    description: 'List files in an approved AEGIS SafeFS root.',
    inputSchema: {
      type: 'object',
      properties: { root: { type: 'string' }, rel_path: { type: 'string' } },
    },
  },
  {
    name: 'aegis_fs_read',
    policy: 'SAFE',
    description: 'Read a file from an approved AEGIS SafeFS root.',
    inputSchema: {
      type: 'object',
      required: ['rel_path'],
      properties: { root: { type: 'string' }, rel_path: { type: 'string' } },
    },
  },
  {
    name: 'aegis_fs_write',
    policy: 'ASK',
    description: 'Write a file inside a writable AEGIS SafeFS root (requires one-time AEGIS approval).',
    inputSchema: {
      type: 'object',
      required: ['rel_path', 'content'],
      properties: { root: { type: 'string' }, rel_path: { type: 'string' }, content: { type: 'string' } },
    },
  },
  {
    name: 'aegis_memory_search',
    policy: 'SAFE',
    description: 'Search governed AEGIS personal memory.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string' }, limit: { type: 'number' } },
    },
  },
  {
    name: 'aegis_projects_list',
    policy: 'SAFE',
    description: 'List indexed AEGIS projects.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'aegis_github_search_repos',
    policy: 'SAFE',
    description: 'Search GitHub repositories (authenticated user or public) matching a query.',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: { query: { type: 'string' }, owner: { type: 'string' } },
    },
  },
  {
    name: 'aegis_github_inspect_repo',
    policy: 'SAFE',
    description: 'Verify repository owner, visibility, default branch, and description.',
    inputSchema: {
      type: 'object',
      required: ['repo'],
      properties: { repo: { type: 'string' } },
    },
  },
  {
    name: 'aegis_github_clone_repo',
    policy: 'ASK',
    description: 'Clone a verified GitHub repository into /home/adarshjii/Projects/<name> without overwriting existing folders (requires one-time AEGIS approval).',
    inputSchema: {
      type: 'object',
      required: ['repo'],
      properties: {
        repo: { type: 'string' },
        dest_name: { type: 'string' },
      },
    },
  },
];

async function runToolImpl(name, args, { execFileFn = defaultExecFileAsync } = {}) {
  switch (name) {
    case 'aegis_status': {
      const [health, res] = await Promise.all([
        httpJson('GET', '/api/v1/health'),
        httpJson('GET', '/api/v1/system/resources').catch(() => ({})),
      ]);
      return { health, resources: res };
    }
    case 'aegis_fs_list':
      return httpJson('POST', '/api/v1/fs/list', { root: args.root || 'workspace', rel_path: args.rel_path || '' });
    case 'aegis_fs_read':
      return httpJson('POST', '/api/v1/fs/read', { root: args.root || 'workspace', rel_path: String(args.rel_path || '') });
    case 'aegis_fs_write':
      return httpJson('POST', '/api/v1/fs/write', {
        root: args.root || 'aegis-data',
        rel_path: String(args.rel_path || ''),
        content: String(args.content || ''),
      });
    case 'aegis_memory_search': {
      const q = encodeURIComponent(String(args.query || ''));
      const lim = Math.min(25, Math.max(1, Number(args.limit) || 10));
      return httpJson('GET', `/api/v1/memory?q=${q}&limit=${lim}`);
    }
    case 'aegis_projects_list':
      return httpJson('GET', '/api/v1/projects');
    case 'aegis_github_search_repos': {
      const query = String(args.query || '').trim();
      if (!query) throw new Error('empty_query');
      let owner = args.owner ? String(args.owner).trim() : '';
      if (!owner) {
        try {
          const { stdout: u } = await execFileFn('gh', ['api', 'user', '--jq', '.login'], { timeout: 8000 });
          owner = u.trim();
        } catch { owner = ''; }
      }
      const results = [];
      if (owner) {
        try {
          const { stdout } = await execFileFn('gh', [
            'repo', 'list', owner, '--limit', '30',
            '--json', 'name,nameWithOwner,isPrivate,defaultBranchRef,url,description',
          ], { timeout: 10_000 });
          const owned = JSON.parse(stdout || '[]');
          const needle = query.toLowerCase().replace(/[^a-z0-9]/g, '');
          for (const r of owned) {
            const hay = `${r.name} ${r.description || ''}`.toLowerCase().replace(/[^a-z0-9]/g, '');
            if (hay.includes(needle)) results.push(r);
          }
        } catch { /* fall through to public search */ }
      }
      if (results.length === 0) {
        const { stdout } = await execFileFn('gh', [
          'search', 'repos', query, '--limit', '8',
          '--json', 'name,fullName,isPrivate,url,description,defaultBranch',
        ], { timeout: 10_000 });
        for (const r of JSON.parse(stdout || '[]')) results.push(r);
      }
      return { ok: true, owner: owner || null, matches: results };
    }
    case 'aegis_github_inspect_repo': {
      const repo = String(args.repo || '').trim();
      if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
        throw new Error('invalid_repo_slug');
      }
      const { stdout } = await execFileFn('gh', [
        'repo', 'view', repo, '--json', 'name,nameWithOwner,isPrivate,defaultBranchRef,url,description',
      ], { timeout: 10_000 });
      const info = JSON.parse(stdout);
      return { ok: true, visibility: info.isPrivate ? 'private' : 'public', repo: info };
    }
    case 'aegis_github_clone_repo': {
      const { repo, destination } = args;
      let visibility = 'unknown';
      try {
        const { stdout: vOut } = await execFileFn('gh', ['repo', 'view', repo, '--json', 'isPrivate'], { timeout: 8000 });
        const vJson = JSON.parse(vOut || '{}');
        visibility = vJson.isPrivate ? 'private' : 'public';
      } catch { /* proceed with clone auth check */ }

      try {
        await execFileFn('gh', ['repo', 'clone', repo, destination], { timeout: 60_000 });
      } catch (cloneErr) {
        // Clean up partial clone directory if created during failed clone
        try {
          if (fs.existsSync(destination)) fs.rmSync(destination, { recursive: true, force: true });
        } catch { /* ignore */ }
        throw cloneErr;
      }

      const { stdout: headOut } = await execFileFn('git', ['-C', destination, 'rev-parse', 'HEAD'], { timeout: 5000 });
      const { stdout: branchOut } = await execFileFn('git', ['-C', destination, 'rev-parse', '--abbrev-ref', 'HEAD'], { timeout: 5000 });
      const files = fs.readdirSync(destination).filter((f) => f !== '.git').slice(0, 40);
      let readme = '';
      for (const cand of ['README.md', 'readme.md', 'README.txt']) {
        const rp = path.join(destination, cand);
        if (fs.existsSync(rp)) {
          readme = fs.readFileSync(rp, 'utf8').slice(0, 1500);
          break;
        }
      }
      return {
        ok: true,
        repo,
        visibility,
        cloned_path: destination,
        branch: branchOut.trim(),
        commit: headOut.trim(),
        files,
        readme_excerpt: sanitizeOutput(readme),
      };
    }
    default:
      throw new Error(`unknown_mcp_tool: ${name}`);
  }
}

export async function executeMcpTool(name, args = {}, options = {}) {
  const toolDef = MCP_TOOLS.find((t) => t.name === name);
  const store = options.store || new GovernanceStore();
  const projectsRoot = options.projectsRoot || DEFAULT_PROJECTS_ROOT;
  return authorizeAndExecute({
    toolDef,
    rawArgs: args,
    context: options.context || {},
    store,
    projectsRoot,
    waitForDecision: Boolean(options.waitForDecision),
    pollIntervalMs: options.pollIntervalMs || 200,
    emitPendingIpc: Boolean(options.emitPendingIpc),
    executor: (normalized) => runToolImpl(name, normalized, { execFileFn: options.execFileFn }),
  });
}

export async function handleJsonRpcMessage(req, options = {}) {
  const id = req.id ?? null;
  try {
    if (req.method === 'initialize') {
      return {
        jsonrpc: '2.0', id,
        result: { protocolVersion: '2024-11-05', serverInfo: { name: 'aegis-mcp-bridge', version: '1.1.0' }, capabilities: { tools: {} } },
      };
    }
    if (req.method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
    }
    if (req.method === 'tools/call') {
      const out = await executeMcpTool(req.params?.name, req.params?.arguments || {}, {
        waitForDecision: options.waitForDecision ?? true,
        emitPendingIpc: options.emitPendingIpc ?? true,
        store: options.store,
        projectsRoot: options.projectsRoot,
        context: options.context || {},
        execFileFn: options.execFileFn,
      });
      return {
        jsonrpc: '2.0', id,
        result: { content: [{ type: 'text', text: sanitizeOutput(out) }] },
      };
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } };
  } catch (e) {
    return {
      jsonrpc: '2.0', id,
      error: { code: -32000, message: sanitizeOutput(e?.message || e) },
    };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdin.setEncoding('utf8');
  let buf = '';
  process.stdin.on('data', async (chunk) => {
    buf += chunk;
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line) continue;
      let req;
      try { req = JSON.parse(line); } catch { continue; }
      const resp = await handleJsonRpcMessage(req, { waitForDecision: true, emitPendingIpc: true });
      process.stdout.write(JSON.stringify(resp) + '\n');
    }
  });
}
