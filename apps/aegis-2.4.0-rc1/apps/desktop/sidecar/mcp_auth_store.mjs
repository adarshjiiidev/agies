// Central AEGIS MCP Authorization, One-Time Approval, and Durable Run/Session Store.
// Every ASK-gated tool invocation (whether from Hermes JSON-RPC tools/call,
// sidecar mcp.bridge_call, or tests) MUST pass through authorizeAndExecute().
// Model-supplied booleans (e.g. approved: true) are NEVER trusted.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_PROJECTS_ROOT = '/home/adarshjii/Projects';
export const PENDING_APPROVAL_IPC_PATH = '/tmp/opencode/aegis-pending-approval.json';
const APPROVAL_TTL_MS = 5 * 60 * 1000;

export function canonicalJson(val) {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return '[' + val.map(canonicalJson).join(',') + ']';
  const keys = Object.keys(val).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(val[k])).join(',') + '}';
}

export function sha256Hex(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

function ensureSafeDir(dirPath) {
  if (fs.existsSync(dirPath)) {
    const st = fs.lstatSync(dirPath);
    if (st.isSymbolicLink()) throw new Error(`symlink_directory_rejected: ${dirPath}`);
  } else {
    fs.mkdirSync(dirPath, { recursive: true, mode: 0o700 });
  }
}

export function writeJsonAtomic0600(filePath, data) {
  const dir = path.dirname(filePath);
  ensureSafeDir(dir);
  const tmp = `${filePath}.tmp.${process.pid}`;
  if (fs.existsSync(tmp) && fs.lstatSync(tmp).isSymbolicLink()) {
    throw new Error('refusing_symlink_temp_file');
  }
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.chmodSync(tmp, 0o600);
  fs.renameSync(tmp, filePath);
}

export function normalizeAndValidateToolArgs(toolName, rawArgs = {}, { projectsRoot = DEFAULT_PROJECTS_ROOT } = {}) {
  const clean = { ...(rawArgs && typeof rawArgs === 'object' ? rawArgs : {}) };
  // Never include model-supplied approval/lease hints in canonical args
  delete clean.approved;
  delete clean.approval_id;
  delete clean.lease_id;

  if (toolName === 'aegis_github_clone_repo') {
    const repo = String(clean.repo || '').trim();
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
      throw new Error('invalid_repo_slug');
    }
    const rawDest = String(clean.dest_name || repo.split('/')[1]).trim();
    if (!rawDest || rawDest.includes('/') || rawDest.includes('\\') || rawDest === '.' || rawDest === '..' || !/^[A-Za-z0-9_.-]+$/.test(rawDest)) {
      throw new Error('invalid_dest_name');
    }
    const rootReal = fs.existsSync(projectsRoot) ? fs.realpathSync(projectsRoot) : path.resolve(projectsRoot);
    const dest = path.resolve(rootReal, rawDest);
    if (!dest.startsWith(rootReal + path.sep)) {
      throw new Error('destination_outside_projects_root');
    }
    if (fs.existsSync(dest)) {
      const st = fs.lstatSync(dest);
      if (st.isSymbolicLink()) throw new Error(`symlink_destination_rejected: ${dest}`);
      throw new Error(`destination_already_exists: ${dest}`);
    }
    return {
      normalized: { repo, dest_name: rawDest, destination: dest },
      resource: repo,
      destination: dest,
      risk: 'high',
      reason: `Clone GitHub repository ${repo} into ${dest}`,
      consequence: `Creates ${dest} and downloads repository contents`,
    };
  }

  if (toolName === 'aegis_fs_write') {
    const root = String(clean.root || 'aegis-data').trim();
    const relPath = String(clean.rel_path || '').trim();
    if (!relPath || relPath.includes('..') || path.isAbsolute(relPath)) {
      throw new Error('invalid_rel_path');
    }
    const content = String(clean.content ?? '');
    return {
      normalized: { root, rel_path: relPath, content_sha256: sha256Hex(content), bytes: Buffer.byteLength(content, 'utf8'), content },
      resource: `${root}:${relPath}`,
      destination: relPath,
      risk: 'medium',
      reason: `Write ${Buffer.byteLength(content, 'utf8')} bytes to ${root}:${relPath}`,
      consequence: `Modifies file ${relPath} under SafeFS root ${root}`,
    };
  }

  return {
    normalized: clean,
    resource: String(clean.repo || clean.rel_path || clean.query || toolName),
    destination: '',
    risk: 'low',
    reason: `Execute ${toolName}`,
    consequence: 'Read-only operation',
  };
}

export class GovernanceStore {
  constructor(storePath = null) {
    const dataDir = process.env.AEGIS_DATA_DIR || '/home/adarshjii/Projects/agies/.aegis';
    this.storePath = storePath || path.join(dataDir, 'hermes_governance.json');
    this.activeClones = new Set();
  }

  _load() {
    try {
      if (fs.existsSync(this.storePath)) {
        const raw = fs.readFileSync(this.storePath, 'utf8');
        const parsed = JSON.parse(raw);
        return {
          sessions: parsed.sessions || {},
          runs: parsed.runs || {},
          approvals: parsed.approvals || {},
          leases: parsed.leases || {},
        };
      }
    } catch { /* corrupt/empty fallback */ }
    return { sessions: {}, runs: {}, approvals: {}, leases: {} };
  }

  _save(db) {
    writeJsonAtomic0600(this.storePath, db);
  }

  upsertSession({ aegis_session_id, hermes_session_id, principal_id = 'local-admin', active_run_id = '', active_turn_id = '', project_id = '' }) {
    const db = this._load();
    db.sessions[aegis_session_id] = {
      aegis_session_id,
      hermes_session_id,
      principal_id,
      active_run_id,
      active_turn_id,
      project_id,
      updated_at_ms: Date.now(),
    };
    this._save(db);
    return db.sessions[aegis_session_id];
  }

  upsertRun({ run_id, aegis_session_id, hermes_session_id, principal_id = 'local-admin', turn_id = '', status = 'running' }) {
    const db = this._load();
    const prev = db.runs[run_id] || {};
    db.runs[run_id] = {
      ...prev,
      run_id,
      aegis_session_id: aegis_session_id || prev.aegis_session_id || '',
      hermes_session_id: hermes_session_id || prev.hermes_session_id || '',
      principal_id: principal_id || prev.principal_id || 'local-admin',
      turn_id: turn_id || prev.turn_id || '',
      status,
      created_at_ms: prev.created_at_ms || Date.now(),
      updated_at_ms: Date.now(),
    };
    this._save(db);
    return db.runs[run_id];
  }

  getRun(runId) {
    return this._load().runs[runId] || null;
  }

  cancelRunAndApprovals(runId) {
    const db = this._load();
    if (db.runs[runId]) {
      db.runs[runId].status = 'cancelled';
      db.runs[runId].updated_at_ms = Date.now();
    }
    for (const apr of Object.values(db.approvals)) {
      if (apr.run_id === runId && apr.decision === 'pending') {
        apr.decision = 'cancelled';
      }
    }
    this._save(db);
  }

  issueLease({ principal_id = 'local-admin', run_id, tool, resource, ttlMs = APPROVAL_TTL_MS }) {
    const db = this._load();
    const lease_id = 'lease-' + crypto.randomUUID();
    const now = Date.now();
    db.leases[lease_id] = {
      lease_id,
      principal_id,
      run_id,
      tool,
      resource,
      created_at_ms: now,
      expires_at_ms: now + ttlMs,
      revoked: false,
    };
    this._save(db);
    return db.leases[lease_id];
  }

  createPendingApproval({
    principal_id = 'local-admin',
    aegis_session_id = '',
    hermes_session_id = '',
    run_id = '',
    turn_id = '',
    tool,
    canonical_args_digest,
    resource,
    destination = '',
    visibility = '',
    risk = 'high',
    reason = '',
    consequence = '',
    ttlMs = APPROVAL_TTL_MS,
    emitPendingIpc = false,
  }) {
    const db = this._load();
    const now = Date.now();
    const approval_id = 'apr-' + crypto.randomUUID();
    const record = {
      approval_id,
      principal_id,
      aegis_session_id,
      hermes_session_id,
      run_id,
      turn_id,
      tool,
      canonical_args_digest,
      resource,
      destination,
      visibility,
      risk,
      reason,
      consequence,
      created_at_ms: now,
      expires_at_ms: now + ttlMs,
      decision: 'pending',
      consumed: false,
      consumed_at_ms: null,
    };
    db.approvals[approval_id] = record;
    this._save(db);
    if (emitPendingIpc) {
      try { writeJsonAtomic0600(PENDING_APPROVAL_IPC_PATH, record); } catch { /* ignore */ }
    }
    return record;
  }

  decideApproval(approvalId, decision, { principal_id = 'local-admin' } = {}) {
    if (!['approved', 'denied', 'cancelled'].includes(decision)) {
      throw new Error('invalid_decision');
    }
    const db = this._load();
    const rec = db.approvals[approvalId];
    if (!rec) throw new Error('invalid_approval_id');
    if (rec.principal_id !== principal_id) throw new Error('approval_principal_mismatch');
    if (rec.consumed) throw new Error('approval_already_consumed');
    if (Date.now() > rec.expires_at_ms) throw new Error('approval_expired');
    rec.decision = decision;
    rec.decided_at_ms = Date.now();
    this._save(db);
    return rec;
  }

  getApproval(approvalId) {
    return this._load().approvals[approvalId] || null;
  }

  consumeApproved({ approval_id, principal_id = 'local-admin', run_id = '', tool, canonical_args_digest }) {
    const db = this._load();
    const rec = db.approvals[approval_id];
    if (!rec) throw new Error('invalid_approval_id');
    const run = rec.run_id ? db.runs[rec.run_id] : null;
    if (run && run.status === 'cancelled') throw new Error('run_cancelled');
    if (rec.decision === 'denied') throw new Error('approval_denied');
    if (rec.decision === 'cancelled') throw new Error('approval_cancelled');
    if (rec.decision !== 'approved') throw new Error('approval_pending');
    if (rec.consumed) throw new Error('approval_already_consumed');
    if (Date.now() > rec.expires_at_ms) throw new Error('approval_expired');
    if (rec.tool !== tool) throw new Error('approval_tool_mismatch');
    if (rec.principal_id !== principal_id) throw new Error('approval_principal_mismatch');
    if ((rec.run_id || '') !== (run_id || '')) throw new Error('approval_run_mismatch');
    if (rec.canonical_args_digest !== canonical_args_digest) throw new Error('approval_args_mismatch');

    rec.consumed = true;
    rec.consumed_at_ms = Date.now();
    this._save(db);
    return rec;
  }
}

export async function authorizeAndExecute({
  toolDef,
  rawArgs = {},
  context = {},
  executor,
  store = new GovernanceStore(),
  projectsRoot = DEFAULT_PROJECTS_ROOT,
  waitForDecision = false,
  pollIntervalMs = 200,
  emitPendingIpc = false,
}) {
  if (!toolDef) throw new Error('unknown_mcp_tool');
  if (toolDef.policy === 'BLOCK') throw new Error(`blocked_by_policy: ${toolDef.name}`);

  const principal_id = String(context.principal_id || 'local-admin');
  const run_id = String(context.run_id || '');
  const activeRun = run_id ? store.getRun(run_id) : null;
  if (activeRun && activeRun.status === 'cancelled') {
    throw new Error('run_cancelled');
  }

  const { normalized, resource, destination, risk, reason, consequence } = normalizeAndValidateToolArgs(
    toolDef.name,
    rawArgs,
    { projectsRoot },
  );
  const canonical_args_digest = sha256Hex(canonicalJson(normalized));

  if (toolDef.policy === 'ASK') {
    // Model-supplied `approved: true` is intentionally ignored.
    let approvalId = context.approval_id || rawArgs?.approval_id || null;
    if (!approvalId) {
      const pending = store.createPendingApproval({
        principal_id,
        aegis_session_id: String(context.aegis_session_id || ''),
        hermes_session_id: String(context.hermes_session_id || ''),
        run_id,
        turn_id: String(context.turn_id || ''),
        tool: toolDef.name,
        canonical_args_digest,
        resource,
        destination,
        visibility: String(context.visibility || ''),
        risk,
        reason,
        consequence,
        emitPendingIpc,
      });
      if (!waitForDecision) {
        const err = new Error(`approval_required: ${pending.approval_id}`);
        err.code = 'approval_required';
        err.approval = pending;
        throw err;
      }
      approvalId = pending.approval_id;
      const deadline = pending.expires_at_ms;
      while (Date.now() < deadline) {
        const cur = store.getApproval(approvalId);
        const rCur = run_id ? store.getRun(run_id) : null;
        if (rCur && rCur.status === 'cancelled') throw new Error('run_cancelled');
        if (!cur) throw new Error('approval_lost');
        if (cur.decision === 'approved') break;
        if (cur.decision === 'denied') throw new Error('approval_denied');
        if (cur.decision === 'cancelled') throw new Error('approval_cancelled');
        await new Promise((r) => setTimeout(r, pollIntervalMs));
      }
    }

    store.consumeApproved({
      approval_id: approvalId,
      principal_id,
      run_id,
      tool: toolDef.name,
      canonical_args_digest,
    });
  }

  // Prevent concurrent clone races on the same destination
  const lockKey = toolDef.name === 'aegis_github_clone_repo' ? destination : null;
  if (lockKey) {
    if (store.activeClones.has(lockKey)) {
      throw new Error(`concurrent_clone_rejected: ${lockKey}`);
    }
    store.activeClones.add(lockKey);
  }
  try {
    return await executor(normalized);
  } finally {
    if (lockKey) store.activeClones.delete(lockKey);
  }
}
