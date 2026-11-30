# TEST_RESULTS — AEGIS-2.4.0-ryoku-rc1

Timestamped raw logs: `audits/releases/2.4.0-ryoku-rc1/logs/20261130T112611Z-*.txt`.
**Nothing claimed unless executed + verified. Skipped/unruntime items marked.** Baseline + secret-free.

## Environment (inspected, not assumed; no global changes)
- Python 3.14.10 (system) + project venv `.venv` (Python 3.14.10; fastapi/uvicorn/pytest; editable `aegis-api`/`aegis-contracts`). **No global Python changes.**
- Node v26.13.1, npm 12.2.2. **Bun NOT installed.** Rust/Cargo 1.99.1 (Arch). Quickshell 0.3.2. Hyprland 0.57.2. Ryoku v1.1.0. sqlite3 3.54.1. systemd 262. Wayland session + Hyprland monitor. Headless Chrome `google-chrome-stable`. 
- Hardware: 8 CPU, ~7.6 GB RAM. **Omniswarm 120 agents = definitions only; not launching 120 workers.** 
- Build tools: `qmllint 1.0`, `qs`, `cargo`, `cargo-tauri`, `ss`, `curl`, `systemctl`. No `sudo`. No system packages. 

## Baseline protections verified
`git rev-parse HEAD`=`d8b334c...`; branch `master`→`integration/aegis-2.4.0-ryoku-rc1`; status clean + untracked incoming zip. **8765 `aegis.service` active before+after; not touched.** 8770 inspected free. **`.aegis/`, secrets, migrations, DBs, audit, Jarvis UI, FastAPI backend unchanged.** Timestamped backup outside repo + SQLite **online backup API** + `git bundle` + verify. 

## 1. Existing FastAPI backend (`apps/api/tests`) — **52 passed, 1 warning** (`pytest`, PYTHONPATH=apps/api)
Log `...-fastapi-pytest.txt`. Migration+backup/restore: `test_migration_is_idempotent_and_nondestructive`, `test_restart_recovery_marks_interrupted`, `test_cli_backup_restore_roundtrip` PASSED. 
Auth/security PASSED: `test_health_public`, `test_api_requires_auth`, `test_bearer_auth_works`, `test_login_sets_cookie_and_csrf` (CSRF/session), `test_admin_token_file_protected`, `test_unknown_capability_denied` (capability denial), `test_approval_required_and_single_use`, `test_scope_mismatch_path`, `test_untrusted_separated` (principal isolation), `test_local_only_default`. 
**SafeFS** PASSED: `test_fs_write_success_with_approval_and_verification`, `test_fs_traversal_rejected`, `test_fs_unknown_root_rejected`, `test_fs_writable_root_required`, `test_fs_symlink_rejected`. 
**Audit** PASSED: `test_audit_chain_verifies_and_detects_tamper`. **Memory review** PASSED: `test_memory_lifecycle`, `test_memory_correction_and_export`. 
**Existing backend starts + health:** `GET /api/v1/health` → `{"ok":true,"status":"healthy",...}` on 127.0.0.1:8770. FastAPI backend unmodified. 

## 2. Incoming application `apps/aegis-2.4.0-rc1`
- **Dependencies installed.** Release ships `bun.lock` but **`bun` NOT installed** → `npm ci --legacy-peer-deps` (+ `npm install --legacy-peer-deps` first run); **peer conflict** vite@8/plugin-react@6/esbuild noted; `package-lock.json` generated + preserved; incoming `bun.lock` preserved. **Not global.**
- **TypeScript / lint:** `tsc --noEmit` (`npm run lint`) **PASS**. 
- **Unit tests:** `npm test` (`tsx --test src/core/aegisEngine.test.ts`) **20/20 PASS, 0 fail** (incl 120-agent workforce, Omniswarm DAG, MiroFish/OASIS simulated pipeline + isolation, PentAGI hardening, Software Forge hashes+rollback, Robotics 20-stage+PID+kinematics `SIMULATED_ONLY_NOT_PHYSICAL`, inference no-auto-download, World/Finance non-trading, screen redaction + hotkey conflict, governed learning, SafeFS-like project indexing excludes secrets, click-through sync, Ryoku R1-R11 + snapshot restore). 
- **Production frontend build:** `vite build` **PASS** (`npm run build`, reproducible base `/aegis-rc1/`); `tsc`+`vite`. Chunk-size warning only. (Non-fatal `/showcase` font path note inherited from incoming; not a secret.) 
- **Browser routes + console:** headless `google-chrome-stable --headless=new` `http://127.0.0.1:8770/aegis-rc1/` → app **renders** (not stuck "Initializing"), **no app console errors**; only harmless Chrome dbus portal noise. Existing Jarvis `http://127.0.0.1:8770/` **200**. 
- **API uses authoritative backend:** incoming frontend calls relative `/api/aegis/*` on **same origin 8770**; **no second backend running**; no incoming Express service; no `/api/v1` bypass; adapter requires auth. **No new route bypasses authorization.** 
- **Browser-crypto defect found + fixed:** `engineeringOsEngine.ts` `node:crypto createHash` → portable `sha256Hex`; verified matches Node `crypto.createHash('sha256')` on test vectors; tsc+tests+build+browser pass. 

## 3. Incoming Express server `apps/aegis-2.4.0-rc1/server.ts` (fixed; test-launched; NOT installed)
- `npx tsx server.ts` `NODE_ENV=production AEGIS_HOST=127.0.0.1 AEGIS_PORT=8770`. **`ss -tlnp` → `127.0.0.1:8770`.** `GET /api/aegis/health` GET ok. **Unsafe POST `/api/aegis/os/automation/run` → 403.** Stopped. 
- **Wildcard rejection:** `AEGIS_HOST=0.0.0.0`/`::`/`*`/empty → throws `Refusing to bind ... wildcard`, exit. **`AEGIS_PORT=8765` → refuses protected port.** loopback-only. 
- Existing incoming tests run against engine, not server; server runtime verified manually. 

## 4. Authoritative adapter `apps/api/aegis_rc1_adapter.py` (executed against running service)
- no-auth `GET /api/aegis/state`,`/api/aegis/health` → **401**. 
- Bearer admin token (read server-side, NOT printed) `GET /api/aegis/health` → **200** `singleAuthority:true`, `protectedLegacyPort:8765`, `servicePort:8770`. `/api/aegis/state` → ok, `autoTradingAllowed:false`, `simulatedOnlyNotPhysical:true`, no secrets. 
- `POST /api/aegis/os/automation/run` (authed) → **403 UNSAFE_ROUTE_DENIED.** `GET /api/v1/health` → 200. `/aegis-rc1` → 200. 

## 5. Native layer
- **Tauri v2** (`tauri-build`/`tauri` 2.0→resolved 2.8/2.13; `tauri-plugin-single-instance`). Rust 1.99.1. Linux webkit2gtk **present**. `cargo check` **PASS**; `cargo build` **PASS**. 
- **Fixes applied:** added `build.rs` (`tauri_build::build()`); provided `icons/icon.png` (copied from repo Jarvis; nothing fabricated); set `bundle.icon`; removed CSP `127.0.0.1:3000`/`localhost:3000`; `devUrl`/CSP `127.0.0.1:8770`. 
- **`tauri build` appimage/deb packaging NOT run** (not claimed); no system deps installed. Single-instance + `get_native_host_status` (no secrets) reviewed. 
- **QML syntax + Quickshell load:** `qmllint` emits **no diagnostics** (this qmllint exits 255 when silent); `qs -p apps/overlay/src/AegisOverlay.qml` → **"Configuration Loaded"**, no QML errors; `BeneathTestWindow.qml` lint-clean; incoming overlay lint-clean. Wayland/Hyprland compatible (live session). **Physical click-through NOT verified.** Manual test `apps/overlay/tests/clickthrough-manual-test.md` + `BeneathTestWindow.qml` preserved. **Overlay not started as service.** 
- **Ryoku plugin lifecycle:** `ryoku plugin validate integrations/ryoku/plugin` → **0 blocking, 0 warnings**; incoming adapted `.../aegis` → **0 blocking, 0 warnings**; permissions inspected (network loopback-only `127.0.0.1:8770`; **no privileged**; curl/xdg-open); **not installed; no `--yes`/`--allow-findings`; existing plugins + Ryoku config preserved.** 

## 6. Port & privacy (executed; `ss`)
- **8765 unchanged** before/after; `127.0.0.1:8765` active `aegis.service`; not touched. 
- **8770 `127.0.0.1` only**; **no `0.0.0.0`/`::` wildcard**; no LAN; single `aegis-2.4.0-rc1.service`; no duplicates. 
- **Secrets scan:** no `AIza…`/`sk-…`/`AKIA…`/`GEMINI_API_KEY=`/`PRIVATE KEY`/`admin.token` in **bundle**, **logs**, **unit**, **reports**; secrets not in Git; `.env*` placeholders; SafeFS unchanged. 
- **SQLite:** `.aegis/aegis.db` `PRAGMA integrity_check`=ok; online backup; **not reset/replaced; no data loss** (memories/principals/api_tokens unchanged; audit log only **appended**; original `audit_log`=551 preserved + appended); `admin.token` 0600 intact. 

## Skipped / not-runtime-tested (honest; NOT claimed)
- `bun` reproducible install (bun absent). 
- `tauri build` appimage/deb packaging. 
- **Physical click-through** (manual test provided; not physically verified). **Overlay not run as installed service.** 
- **Ryoku plugin installed** (validated only). 
- **MiroFish/OASIS real runtimes** (adapter vs unconnected vs missing sidecar vs simulated honestly marked; simulated tests pass; no real runtime claimed). 
- **Real external provider calls / Gemini live** (no key provided; not printed; local-first). 
- **Physical robotics/hardware.** 
- Incoming standalone Express **full mutation parity** (incoming-only unsafe routes denied; not integrated). Incoming nested app served by FastAPI in installed system. 

## Commands actually executed (summary; secrets never printed; no destructive ops; no sudo)
`git rev-parse HEAD`,`git status`,`git branch`,`git bundle create/verify`,`git ls-files`,`git diff`,`git checkout -b`,`git check-ignore`
`ss -tlnp`,`ps aux`,`systemctl --user list-units/list-unit-files/is-active/is-enabled/daemon-reload/enable/restart/disable/show`,`journalctl --user`,`hyprctl version/monitors`
`python3 verify_manifest.py`, SQLite `Connection.backup`, `sqlite3 PRAGMA integrity_check`
`PYTHONPATH=apps/api .venv/bin/python -m pytest apps/api/tests -q`, `... test_migration_backup test_core -v`
`PYTHONPATH=apps/api .venv/bin/python -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port 8770`
`curl .../api/v1/health`,`.../api/aegis/health`,`.../api/aegis/state`,`POST .../os/automation/run`,`.../aegis-rc1`
`npm ci`,`npm install`,`npm run build`,`npm test`,`npm run lint`,`npx tsc --noEmit`
`npx tsx server.ts` (AEGIS_HOST/_PORT wildcard/8765 rejection tests)
`cargo check`,`cargo build` (src-tauri)
`qmllint`,`qs -p`,`timeout 8 qs -p`,`ryoku plugin validate`,`ryoku plugin add --help`,`ryoku plugin new`
`google-chrome-stable --headless=new ... --dump-dom`
`scripts/aegis-target-b-install-ryoku.sh`,`scripts/aegis-target-b-rollback.sh`
`pkill` (stop only our test servers), backup script. 
