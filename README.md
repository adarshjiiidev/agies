# AEGIS — Unified Local-First Personal AI Operating Platform (Ryoku Linux)

**One AEGIS.** Central executive authority + complete **Jarvis-derived UI** as primary interface + **PentAGI** isolated security lab + **native Ryoku** integration. Clean monorepo, not three merged repos. No fake integrations, no dead controls, truthful `NOT_CONFIGURED`/`UNAVAILABLE`/`BLOCKED`.

> Source intake + full audit in `audits/`. Build evidence in `audits/release-verification.md`, `docs/BUILD_PROGRESS.md`. Feature matrix `architecture/feature-reconciliation-matrix.md`.

## Service Topology (Loopback Only)
- `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`): Authoritative RC1 FastAPI governance backend (`apps/api/aegis_rc1_adapter.py`, `.aegis/aegis.db`, `SecretStore`, `MemoryStore`, `ProviderRegistry`).
- `aegis-native-companion.service`: Native Tauri v2 desktop companion (`aegis-desktop`), supervised stdio Node sidecar (`aegis-sidecar.mjs`), Unix control socket (`$XDG_RUNTIME_DIR/aegis-companion.sock`), `Alt+Space` toggle, and `Ctrl+Alt+Space` hold-to-talk. Connects to `http://127.0.0.1:8770`.
- `aegis.service` (`127.0.0.1:8765`): Legacy workstation service preserved untouched.

Admin token: `.aegis/secrets/admin.token` (0600; local; **never in browser**). Local-only by default; no external model calls without explicit config + consent.

## Layout
`apps/api` FastAPI core · `apps/aegis-2.4.0-rc1` Jarvis/AEGIS frontend + Tauri v2 native host + stdio sidecar · `apps/overlay` Quickshell Wayland layers · `apps/cli` · `packages/contracts` · `migrations` · `packaging` · `scripts` · `audits/`.

## Test (without colliding with active 8765/8770 services)
- FastAPI: `.venv/bin/pytest apps/api/tests/ -q` (uses isolated temp SQLite DBs)
- Rust native host: `cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml`
- Sidecar: `node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs`
- Frontend: `cd apps/aegis-2.4.0-rc1 && npm test`

## Honesty
No model provider configured → chat `not_configured`. **PentAGI runtime BLOCKED here (no Docker daemon);** `DOCKER_INSIDE=false`, no host socket, scope+approval required. Project graph/code-index full rebuild **Deferred**. Optional Prowl/Rashin preserved. See known limitations `audits/release-verification.md` + `docs/`.
