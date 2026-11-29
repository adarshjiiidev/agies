# Repository Intake

Phase 0/1 evidence. Nothing in any source was modified; originals preserved; protected baseline branch `aegis-protected-baseline` created in each clone. No force-push, no remote writes. Backup of user Jarvis data at `/tmp/opencode/aegis-backup/jarvis-userdata-backup.tgz`. Pre-existing work untouched: `/home/adarshjii/Projects/Agies-Rebuild`, `/home/adarshjii/Projects/jarvis-src`, `/home/adarshjii/Jarvis`, and a **pre-existing `aegis` service already listening on 127.0.0.1:8765** (not ours; left running). Build used port 8770/8771.

## Machine / environment
- Working dir `/home/adarshjii/Projects/agies` (empty; not a git repo; initialized fresh). Not a Ryoku system rebuild.
- python3 3.14.10, node v26.13.1, npm 12.2.2, git 2.56.1. **Ryoku v1.1.0 installed**; compositor **Hyprland v0.57.2**; systemd available. **Docker client 29.9.3 present; daemon NOT running** (`/var/run/docker.sock` absent).
- A pre-existing `aegis` process occupies 127.0.0.1:8765; our default chosen 8765 but for verification used 8770/8771.

## Required repositories (exact commits evaluated)
| Role | URL | Default branch | HEAD commit | Tags | Submodules | Worktree |
|---|---|---|---|---|---|---|
| AEGIS foundation | https://github.com/adarshjiiidev/Aegis.git | main | `00786500c319d92d3b57cac8c12ae5f8e2f01925` | 0 | none | clean |
| Jarvis UI | https://github.com/adarshjiiidev/jarvis.git | main | `7b55cf5ebdd37e08a2753c654e841b6a90494708` | 0 | none | clean |
| PentAGI fork | https://github.com/adarshjiiidev/pentagi.git | **main** (not `master`; confirms "main") | `cffed9485aa1cca70762cd08a57ac62a80406258` (v2.2.0-3-gcffed94) | 0 on fork | none | clean |
| Temp second brain | https://github.com/adarshjiiidev/Temp-Agies-Second-Brain.git | master | `9239961dfba47690cf5e922b1b34fbd0ccb70ddb` | — | none | clean |
| Ryoku reference | https://github.com/Ryoku-dev/ryoku | main | `0bf11741b22f69f22ad2733025671c7d0a5e1a47` (v1.1.0) | 43 | see below | clean |

## Additional reference
- **PentAGI official upstream**: https://github.com/vxcontrol/pentagi @ `cffed9485aa1cca70762cd08a57ac62a80406258`, 10 tags (v0.1.0…v2.2.0 + unstable?), extra branches `dependabot/*`. **Used only as comparison/security-patch reference; NOT substituted for the user fork.** `diff -rq` (excluding .git) shows the user fork tree == upstream tree at HEAD. **Fork vs upstream: no content difference at evaluated commit.** No upstream patches adopted; nothing merged blindly.

## Fetch / submodule record
All clones: `git clone --recurse-submodules <url>`; `git fetch --all --tags --prune`; `git submodule sync --recursive`; `git submodule update --init --recursive`. Machine-readable snapshots in `audits/source-snapshots/*.txt`. Re-runnable: `sh scripts/snapshot-sources.sh`. No repository has submodules (no `.gitmodules`); submodule list empty.

## Branch heads (all fetched)
- Aegis: `main`, remote `origin/main`. 
- jarvis: `main`, `origin/main` (2-commit history: af7465f → 7b55cf5).
- pentagi (fork): `main`,`origin/main`.
- pentagi-upstream: `main`,`origin/main`, `origin/dependabot/go_modules/backend/go_modules-30a355ed0e`, `origin/dependabot/npm_and_yarn/frontend/npm_and_yarn-a633ac3130`.
- ryoku-reference: `main`,`origin/main`,`origin/bot/refresh-pins`,`origin/feature/hyperion-achievement-relics`,`origin/hyperion`,`origin/nixos`,`origin/release/iso-quick3d`,`origin/unstable-dev`.
- temp-second-brain: `master`,`origin/master`.

## Complete list of repositories + submodules retrieved
Successfully retrieved (cloned, fetched, inspected): `sources/aegis`, `sources/jarvis`, `sources/pentagi`, `sources/temp-second-brain`, `sources/ryoku-reference`, `sources/pentagi-upstream`. **Submodules: none.** No clone failed; no credentials needed (public repos). 

## Baseline tests (actual runs, upstream, unmodified)
- **Aegis** (own venv, py3.14, `pip install -e .[dev]`, `pytest`): **1294 passed, 14 failed, 2 skipped**. Failing list in `audits/aegis-baseline-failures.txt`. System-python run blocked by missing deps (20 collection errors) — recorded. Baseline failures are in upstream `agentmoe` + `integration_p08`, not security regressions; we rebuild those boundaries.
- **Jarvis** (`npm test`, node --test): **4 passed, 0 failed**. `npm run build` = `node --check` on server TS/JS. (No package lock committed in fork.)
- **PentAGI**: not run — **Docker daemon unavailable**; Go/React build not run in this environment. Recorded as `BLOCKED`. (Frontend pnpm, Go modules; not modified.)
- **Ryoku**: reference clone; `ryoku plugin validate` used on our plugin. Ryoku itself not rebuilt.

## Package manifests / locks / build / env / migrations / assets / deployment inspected
- Aegis: `pyproject.toml`, `Cargo.toml`, `Cargo.lock`, `rust-toolchain.toml`, `justfile`, `.python-version`, `config/`, `.agents/`, `examples/`, `docs/adr/`, `.env*`, tests; no license file (`license=Proprietary — Internal Development Only`); Rust crates `aegis_audit_chain`,`aegis_crypto`,`aegis_graph_core`,`aegis_search_core`,`aegis_ffi_common`.
- Jarvis: `package.json`, `server.ts`,`server-logic.mjs`, `.env.example`, `metadata.json`, `index.html`, `docs/`, `showcase/` (incl. Tauri `src-tauri/Cargo.toml`+`Cargo.lock`, sidecar), `slides/`, `LICENSE`(AGPL-3.0),`THIRD_PARTY_NOTICES.md`,`PRIVACY.md`,`SECURITY.md`. No `package-lock.json` in fork.
- PentAGI: `docker-compose*.yml`, `Dockerfile`, `.env.example`, `backend/{go.mod,go.sum,gqlgen,migrations,sqlc,docs,fern}`, `frontend/{package.json,pnpm-lock.yaml,graphql-schema.graphql,...}`, `LICENSE`(MIT),`EULA.md`,`NOTICE`,`licenses/`,`observability/`,`build/`. 
- Ryoku: `nix`,`fedora`,`void`,`installation`,`release`,`ryoku`,`system`,`bin`,`docs`,`LICENSE`,`NOTICE`.

## Major architectural changes (from history)
- Aegis: fork snapshot; L1-L6 + agentmoe + Rust accelerator crates; no web layer; memory T0-T8 with "T0-T3 fully implemented, T4-T8 defined not fully backed" (verified).
- jarvis: `af7465f` initial → `7b55cf5` adds server + showcase framework (static server + safe path resolution; no auth; minimal API).
- PentAGI v0.1.0→v2.2.0 upstream history; React19+Vite; Go+gqlgen; PostgreSQL/pgvector; Docker workers.
- Ryoku v1.1.0; Rashin + Prowl present.
