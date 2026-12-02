# 15 — Automated Test Results

## 1. Test Runs Executed After Final Code Edits
- **Rust (`cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml -q`):** `33 passed; 0 failed; 0 ignored` (includes `presence::tests` generation guards, `ctl_command_allowlist`, `screen_intel`, `audio`, `sidecar`).
- **Sidecar (`node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs`):** `7 passed; 0 failed; 0 cancelled; 0 skipped`.
- **Frontend (`cd apps/aegis-2.4.0-rc1 && npm test`):** `20 passed; 0 failed; 0 cancelled; 0 skipped`.
- **Backend API (`/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q`):** `61 passed` (1 deprecation warning from pytest-asyncio/starlette).
- **QML Lint (`/usr/lib/qt6/bin/qmllint apps/overlay/src/SidekickPresence.qml apps/overlay/src/HighlightLayer.qml apps/overlay/src/AegisOverlay.qml`):** exited `0` (Quickshell `PanelWindow` / `WlrLayershell` extension warnings only; `quickshell -p apps/overlay/src/AegisOverlay.qml` loaded configuration cleanly).
