# TEST_RESULTS — AEGIS 2.4.1

Nothing claimed unless executed. RC1 regression re-run + new additive tests. No `sudo`. 

## Existing AEGIS (regression)
`PYTHONPATH=apps/api .venv/bin/python -m pytest apps/api/tests -q` → **52 passed**. Auth; principal isolation; session+CSRF; capability denial; audit chain; memory review; SQLite `PRAGMA integrity_check`; SafeFS; migration non-destructive + restart recovery; **backup/restore roundtrip**. Backend starts + `/api/v1/health` 200. 

## New 2.4.1 (executed on temp `:8799` + live `:8770`)
- `GET /api/aegis/diagnostics` noauth→**401**; authed→**200** real metrics (`overall`, backend, provider, `defined_agents=104`, `active_workers=0`, `suggested_max_workers=4`, pending/failed/approval, memory, db_integrity=ok, disk, RAM, cpu, load, uptime, `api_latency_ms=null`, overlay `manual_verification_required`, native `not_tested`, warnings, honest states; no secrets). 
- `GET /api/aegis/system/status`, `/api/aegis/diagnostics/export`. 
- `GET /api/aegis/inference/local/status` → `not_configured`, `model_available=false`, `auto_download=false`, `local_only`, GPU `not_tested`, no model. 
- existing `apps/api/tests` still 52 passed. 

## Incoming app
`tsc --noEmit` PASS; `tsx --test` **20/20**; `vite build` PASS; headless-browser render no app console errors. 

## Native
`cargo check` PASS; `cargo test` (none, nothing silently skipped); `cargo build` PASS; **`tauri build` AppImage+deb produced.** Native launch not run. 

## Overlay
`qmllint` no diagnostics; `qs` `Configuration Loaded`. **Physical click-through: MANUAL_VERIFICATION_REQUIRED.** 

## Ryoku
`ryoku plugin validate` 0/0. Not auto-installed. 

## Ports (`ss`)
8765 unchanged active; 8770 `127.0.0.1`; **no wildcard**; no new external listeners; 8765 never touched. 

## Skipped / not-runtime (reasons)
Local real inference (no runtime/model); MiroFish/OASIS real runtime (no source/sidecar); real external provider (no key); physical click-through (no input injection; manual procedure); native launch; Tauri launch acceptance; physical robotics; `bun`. 

## Final live (`:8770`)
service active+enabled; `GET /api/v1/health`=200; app `/aegis-rc1`=200; diagnostics=200/authed + 401/noauth; 8765 active; no wildcard; SQLite integrity ok; no secrets in logs/git/bundle. 
