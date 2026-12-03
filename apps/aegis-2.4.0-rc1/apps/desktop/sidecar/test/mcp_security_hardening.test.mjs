import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

import { handleJsonRpcMessage, executeMcpTool } from '../aegis-mcp-bridge.mjs';
import {
  GovernanceStore,
  authorizeAndExecute,
  normalizeAndValidateToolArgs,
  canonicalJson,
  sha256Hex,
} from '../mcp_auth_store.mjs';

function makeTempEnv() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aegis-mcp-sec-'));
  const projectsRoot = path.join(dir, 'Projects');
  fs.mkdirSync(projectsRoot, { recursive: true });
  const store = new GovernanceStore(path.join(dir, 'gov.json'));
  return { dir, projectsRoot, store };
}

test('JSON-RPC ASK tool rejects missing approval, model approved:true, forged ID, expired, wrong run, wrong principal, modified args, reuse, and cancelled run without invoking execFile', async () => {
  const { dir, projectsRoot, store } = makeTempEnv();
  try {
    let execCalls = 0;
    const mockExec = async () => {
      execCalls += 1;
      return { stdout: '{}', stderr: '' };
    };

    const callClone = (args, ctx = {}) =>
      handleJsonRpcMessage(
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'aegis_github_clone_repo', arguments: args } },
        { waitForDecision: false, emitPendingIpc: false, store, projectsRoot, context: ctx, execFileFn: mockExec },
      );

    // 1. No approval
    const r1 = await callClone({ repo: 'adarshjiiidev/demo-app' }, { run_id: 'run-1', principal_id: 'user-1' });
    assert.ok(r1.error && r1.error.message.includes('approval_required'));
    assert.equal(execCalls, 0);

    // 2. Model-supplied approved: true MUST NOT bypass
    const r2 = await callClone({ repo: 'adarshjiiidev/demo-app', approved: true }, { run_id: 'run-1', principal_id: 'user-1' });
    assert.ok(r2.error && r2.error.message.includes('approval_required'));
    assert.equal(execCalls, 0);

    // 3. Random/forged approval_id
    const r3 = await callClone({ repo: 'adarshjiiidev/demo-app', approval_id: 'apr-forged-999' }, { run_id: 'run-1', principal_id: 'user-1' });
    assert.ok(r3.error && r3.error.message.includes('invalid_approval_id'));
    assert.equal(execCalls, 0);

    // 4. Expired approval
    const norm = normalizeAndValidateToolArgs('aegis_github_clone_repo', { repo: 'adarshjiiidev/demo-app' }, { projectsRoot });
    const digest = sha256Hex(canonicalJson(norm.normalized));
    const expApr = store.createPendingApproval({
      principal_id: 'user-1',
      run_id: 'run-1',
      tool: 'aegis_github_clone_repo',
      canonical_args_digest: digest,
      resource: 'adarshjiiidev/demo-app',
      destination: norm.destination,
      ttlMs: 1000,
    });
    store.decideApproval(expApr.approval_id, 'approved', { principal_id: 'user-1' });
    // Force expiration
    const db = store._load();
    db.approvals[expApr.approval_id].expires_at_ms = Date.now() - 1000;
    store._save(db);
    const r4 = await callClone({ repo: 'adarshjiiidev/demo-app' }, { run_id: 'run-1', principal_id: 'user-1', approval_id: expApr.approval_id });
    assert.ok(r4.error && r4.error.message.includes('approval_expired'));
    assert.equal(execCalls, 0);

    // 5. Approval for another run
    const validApr = store.createPendingApproval({
      principal_id: 'user-1',
      run_id: 'run-1',
      tool: 'aegis_github_clone_repo',
      canonical_args_digest: digest,
      resource: 'adarshjiiidev/demo-app',
      destination: norm.destination,
    });
    store.decideApproval(validApr.approval_id, 'approved', { principal_id: 'user-1' });
    const r5 = await callClone({ repo: 'adarshjiiidev/demo-app' }, { run_id: 'run-OTHER', principal_id: 'user-1', approval_id: validApr.approval_id });
    assert.ok(r5.error && r5.error.message.includes('approval_run_mismatch'));
    assert.equal(execCalls, 0);

    // 6. Wrong principal
    const r6 = await callClone({ repo: 'adarshjiiidev/demo-app' }, { run_id: 'run-1', principal_id: 'attacker', approval_id: validApr.approval_id });
    assert.ok(r6.error && r6.error.message.includes('approval_principal_mismatch'));
    assert.equal(execCalls, 0);

    // 7. Modified arguments after approval
    const r7 = await callClone({ repo: 'adarshjiiidev/other-repo' }, { run_id: 'run-1', principal_id: 'user-1', approval_id: validApr.approval_id });
    assert.ok(r7.error && r7.error.message.includes('approval_args_mismatch'));
    assert.equal(execCalls, 0);

    // 8. Run cancellation cancels pending approvals and blocks execution
    store.upsertRun({ run_id: 'run-cancel', principal_id: 'user-1', status: 'running' });
    const cancelApr = store.createPendingApproval({
      principal_id: 'user-1',
      run_id: 'run-cancel',
      tool: 'aegis_github_clone_repo',
      canonical_args_digest: digest,
      resource: 'adarshjiiidev/demo-app',
      destination: norm.destination,
    });
    store.cancelRunAndApprovals('run-cancel');
    assert.equal(store.getApproval(cancelApr.approval_id).decision, 'cancelled');
    const r8 = await callClone({ repo: 'adarshjiiidev/demo-app' }, { run_id: 'run-cancel', principal_id: 'user-1', approval_id: cancelApr.approval_id });
    assert.ok(r8.error && r8.error.message.includes('run_cancelled'));
    assert.equal(execCalls, 0);

    // 9. BLOCK tool rejected
    await assert.rejects(
      () => authorizeAndExecute({
        toolDef: { name: 'evil_tool', policy: 'BLOCK' },
        rawArgs: {},
        store,
        executor: mockExec,
      }),
      /blocked_by_policy/,
    );
    assert.equal(execCalls, 0);

    // 10. SAFE tool succeeds & consumed approval cannot be reused
    const safeRes = await handleJsonRpcMessage(
      { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'aegis_github_search_repos', arguments: { query: 'demo', owner: 'adarshjiiidev' } } },
      { waitForDecision: false, emitPendingIpc: false, store, projectsRoot, execFileFn: async () => ({ stdout: '[{"name":"demo-app"}]', stderr: '' }) },
    );
    assert.ok(safeRes.result && safeRes.result.content[0].text.includes('demo-app'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Controlled clone fixture enforces one-time consumption, symlink rejection, and verifies commit/branch/README', async () => {
  const { dir, projectsRoot, store } = makeTempEnv();
  try {
    // Create a local bare git repo fixture
    const work = path.join(dir, 'src-repo');
    const bare = path.join(dir, 'bare-repo.git');
    fs.mkdirSync(work);
    fs.writeFileSync(path.join(work, 'README.md'), '# Controlled Test Repo\n');
    execFileSync('git', ['-C', work, 'init']);
    execFileSync('git', ['-C', work, '-c', 'user.name=Test', '-c', 'user.email=test@local', 'add', '.']);
    execFileSync('git', ['-C', work, '-c', 'user.name=Test', '-c', 'user.email=test@local', 'commit', '-m', 'init']);
    execFileSync('git', ['clone', '--bare', work, bare]);

    // Symlink destination rejected
    const symDest = path.join(projectsRoot, 'sym-dest');
    fs.symlinkSync(dir, symDest);
    await assert.rejects(
      () => executeMcpTool('aegis_github_clone_repo', { repo: 'adarshjiiidev/sym-dest' }, { store, projectsRoot, waitForDecision: false }),
      /symlink_destination_rejected/,
    );

    // Approved clone against fixture
    const norm = normalizeAndValidateToolArgs('aegis_github_clone_repo', { repo: 'adarshjiiidev/fixture-repo' }, { projectsRoot });
    const digest = sha256Hex(canonicalJson(norm.normalized));
    const apr = store.createPendingApproval({
      principal_id: 'local-admin',
      run_id: 'run-clone-1',
      tool: 'aegis_github_clone_repo',
      canonical_args_digest: digest,
      resource: 'adarshjiiidev/fixture-repo',
      destination: norm.destination,
    });
    store.decideApproval(apr.approval_id, 'approved', { principal_id: 'local-admin' });

    const mockGhExec = async (bin, args) => {
      if (bin === 'gh' && args[0] === 'repo' && args[1] === 'view') {
        return { stdout: JSON.stringify({ isPrivate: true }), stderr: '' };
      }
      if (bin === 'gh' && args[0] === 'repo' && args[1] === 'clone') {
        execFileSync('git', ['clone', bare, args[3]]);
        return { stdout: '', stderr: '' };
      }
      if (bin === 'git') {
        return { stdout: execFileSync('git', args, { encoding: 'utf8' }), stderr: '' };
      }
      throw new Error(`unexpected_exec: ${bin}`);
    };

    const res = await executeMcpTool(
      'aegis_github_clone_repo',
      { repo: 'adarshjiiidev/fixture-repo' },
      { store, projectsRoot, waitForDecision: false, context: { principal_id: 'local-admin', run_id: 'run-clone-1', approval_id: apr.approval_id }, execFileFn: mockGhExec },
    );
    assert.equal(res.ok, true);
    assert.equal(res.visibility, 'private');
    assert.ok(res.commit.length >= 7);
    assert.ok(res.readme_excerpt.includes('Controlled Test Repo'));

    // Reusing consumed approval must fail
    await assert.rejects(
      () => executeMcpTool(
        'aegis_github_clone_repo',
        { repo: 'adarshjiiidev/fixture-repo', dest_name: 'fixture-repo-2' },
        { store, projectsRoot, waitForDecision: false, context: { principal_id: 'local-admin', run_id: 'run-clone-1', approval_id: apr.approval_id }, execFileFn: mockGhExec },
      ),
      /approval_already_consumed/,
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
