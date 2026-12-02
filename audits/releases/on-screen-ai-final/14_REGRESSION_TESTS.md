# 14 — Regression Tests

All suites executed **after final code edits** on **2026-12-02**:

| Suite | Command | Result |
| --- | --- | --- |
| Rust Native Host & Modules | `cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml -q` | **29 passed, 0 failed** |
| Node Sidecar, MCP & Vision | `node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs` | **4 passed, 0 failed** |
| FastAPI Authority | `/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q` | **61 passed, 0 failed** |
| Frontend Suite | `cd apps/aegis-2.4.0-rc1 && npm test` | **20 passed, 0 failed** |
| Tauri Release Build | `cargo tauri build` | **Exit 0** |
