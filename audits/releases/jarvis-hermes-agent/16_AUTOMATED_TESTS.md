# 16 — Automated Tests

- **Rust (`cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml -q`):** `35 passed; 0 failed`.
- **Sidecar (`node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs`):** `9 passed; 0 failed` (includes `HermesClient` capabilities/runs/SSE/stop & `AEGIS MCP Bridge` GitHub search/clone traversal/overwrite guards).
- **Frontend (`cd apps/aegis-2.4.0-rc1 && npm test`):** `20 passed; 0 failed`.
- **Backend API (`/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q`):** `65 passed` (includes `test_hermes_bridge.py` auth, loopback/sanitize guards, SSE parsing, idempotency, approvals, and stop).
