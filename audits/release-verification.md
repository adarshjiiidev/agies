# Release Verification

Date: 2026-11-29T08:44:44Z. Environment: python3.14, node26, Ryoku v1.1.0, Hyprland, Docker daemon NOT running.

## Commands + results
### `PYTHONPATH=apps/api .venv/bin/python -m pytest apps/api/tests -q`

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
36 passed, 1 warning in 1.94s

### upstream Aegis baseline `pytest -q` (own venv)
1294 passed, 14 failed, 2 skipped (list: audits/aegis-baseline-failures.txt); failures pre-existing upstream
### upstream Jarvis `npm test`
4 passed, 0 failed
### `ryoku plugin validate integrations/ryoku/plugin`
0 blocking, 0 warnings

### service lifecycle
aegis start/stop/status verified on 127.0.0.1; loopback; admin token 0600
### backup/restore
test_cli_backup_restore_roundtrip PASSED; integrity_check; *.pre-restore rollback
### API smoke
GET /api/v1/health 200; GET / 200 Jarvis; GET /aegis.html 200; GET /aegis-runtime.js 200; traversal blocked

## Release gates
- Repository intake: PASS (exact commits; audits/repository-intake.md)
- Jarvis UI: complete preserved + route tests PASS; interaction preserved; honest preview labeling
- AEGIS backend: build PASS; tests PASS; migrations PASS; health PASS
- Security: auth/CSRF; approval; fs; audit-tamper tests PASS; no raw shell/docker; no secrets
- Memory: lifecycle/provenance/search/conflict/deletion PASS
- Provider routing: local-only default PASS; opt-in external PASS; no fake
- PentAGI: adapter+scope+approval+DOCKER_INSIDE=false PASS; **runtime isolation BLOCKED (no docker daemon)**
- Ryoku: plugin validated PASS; launcher; systemd; CLI; Rashin/Prowl preserved
- Data safety: backup+restore+migration PASS
- Packaging: repeatable; provenance; not auto-enable
- Docs: complete
- Release audit: no unresolved critical in shipped code; **PentAGI live runtime + provider credentials require deployment-time verification**

## Known limitations (honest)
- **No browser in this environment** → no rendered screenshots / pixel-diff before-after; route-level serving + preservation verified instead. Jarvis UI itself unmodified. 
- **PentAGI live runtime NOT tested** (Docker daemon down); isolation config generated + reviewed, not empirically verified; no live engagement; no PentAGI creds. 
- **No model provider** configured → chat truthfully `not_configured`; provider routing tested against a local OpenAI-compatible stub; no external calls made. 
- **Project graph / code-index full rebuild Deferred**; upstream inspected. 
- **Prowl/Rashin**: presence + contracts verified; live adapters optional, not wired; nothing auto-disabled. 
- **Tauri native build** not run (no Rust/Tauri toolchain run); Ryoku Quickshell plugin validated via `ryoku plugin validate`; not installed (`--yes` not run, no system mutation). 
- **AGPL combined-work**: source offered; not a legal clearance. AEGIS core separately licensed; Jarvis portions AGPL. PentAGI MIT+EULA. Aegis upstream proprietary/no-license (not vendored).

## Remaining external dependencies
python3.14 + venv; Node only for upstream Jarvis tests; FastAPI stack (pip); **Docker/Podman + isolated worker daemon** for PentAGI; a configured local/remote provider (none by default); **Ryoku v1.1.0 + Hyprland/systemd** for native; written target authorization for any PentAGI engagement. No external network required for core.

## Resource cost / disk
AEGIS core ~50MB RAM idle; SQLite small; no large local model required; no PentAGI stack on boot; optional PentAGI workers (CPU/mem limits; pgvector+Postgres+workers images; ~several GB disk) only when enabled; no re-index every launch. Low-resource mode.
