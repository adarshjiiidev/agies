# AEGIS — Unified Local-First Personal AI Operating Platform (Ryoku Linux)

**One AEGIS.** Central executive authority + complete **Jarvis-derived UI** as primary interface + **PentAGI** isolated security lab + **native Ryoku** integration. Clean monorepo, not three merged repos. No fake integrations, no dead controls, truthful `NOT_CONFIGURED`/`UNAVAILABLE`/`BLOCKED`.

> Source intake + full audit in `audits/`. Build evidence in `audits/release-verification.md`, `docs/BUILD_PROGRESS.md`. Feature matrix `architecture/feature-reconciliation-matrix.md`.

## Quick start
```sh
make setup                 # venv + install (contracts + api + cli)
.venv/bin/aegis start      # or `make api`; loopback 127.0.0.1:8765
open http://127.0.0.1:8765/            # complete Jarvis UI
open http://127.0.0.1:8765/aegis.html  # AEGIS control
.venv/bin/aegis doctor
```
Admin token: `.aegis/secrets/admin.token` (0600; local; **never in browser**). Local-only by default; no external model calls without explicit config + consent. 

## Layout
`apps/api` FastAPI core · `apps/desktop` vendored Jarvis + AEGIS · `apps/cli` · `packages/contracts` · `migrations` · `integrations/ryoku` · `integrations/pentagi`(adapter) · `packaging` · `sources/` protected upstream · `docs/` · `audits/`.

## Test
`make test` → **36 passed**. `make ryoku-validate`. 

## Honesty
No model provider configured → chat `not_configured`. **PentAGI runtime BLOCKED here (no Docker daemon);** `DOCKER_INSIDE=false`, no host socket, scope+approval required. Project graph/code-index full rebuild **Deferred**. Optional Prowl/Rashin preserved. See known limitations `audits/release-verification.md` + `docs/`.
