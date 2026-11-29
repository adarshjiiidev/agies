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
