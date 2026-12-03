# 04 — Central Tool Authorization (`mcp_auth_store.mjs`)

- `GovernanceStore` persists `sessions`, `runs`, `approvals`, and `leases` atomically (`0600` file, `0700` dir, symlink-safe) in `$AEGIS_DATA_DIR/hermes_governance.json`.
- Each approval record binds: `approval_id`, `principal_id`, `aegis_session_id`, `hermes_session_id`, `run_id`, `turn_id`, `tool`, `canonical_args_digest` (SHA-256 of canonical normalized args), `resource`, `destination`, `visibility`, `risk`, `reason`, `consequence`, `created_at_ms`, `expires_at_ms`, `decision`, `consumed`.
- Consumption is atomic and one-time (`consumed = true`) before executor invocation.
