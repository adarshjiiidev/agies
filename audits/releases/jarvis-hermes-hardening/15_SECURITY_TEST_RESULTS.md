# 15 — Security Test Results

- **`apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/mcp_security_hardening.test.mjs` (`11 passed; 0 failed` across sidecar suite):**
  - Direct JSON-RPC ASK call without approval -> rejected (`approval_required`), `execFile` calls = `0`.
  - Model-supplied `approved: true` -> stripped & rejected (`approval_required`), `execFile` calls = `0`.
  - Forged `approval_id` -> rejected (`invalid_approval_id`), `execFile` calls = `0`.
  - Expired approval -> rejected (`approval_expired`), `execFile` calls = `0`.
  - Approval for another run -> rejected (`approval_run_mismatch`), `execFile` calls = `0`.
  - Wrong principal -> rejected (`approval_principal_mismatch`), `execFile` calls = `0`.
  - Modified args after approval -> rejected (`approval_args_mismatch`), `execFile` calls = `0`.
  - Cancelled run -> cancels pending approvals and blocks execution (`run_cancelled`), `execFile` calls = `0`.
  - Consumed approval reuse -> rejected (`approval_already_consumed`).
  - Symlink destination -> rejected (`symlink_destination_rejected`).
  - `BLOCK` tool -> rejected (`blocked_by_policy`), `execFile` calls = `0`.
  - `SAFE` tool -> succeeds.
