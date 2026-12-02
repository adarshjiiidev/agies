# 16 — Automated Test Results

## 1. Test Suites Run After Final Code Edits
- **Rust (`cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml -q`):** `35 passed; 0 failed; 0 ignored` (includes `closed_loop_selection_accepts_circle_and_rejects_line`, `shot_map_and_snap_rect_enforce_aspect_and_iou`, `presence::tests`, `ctl_command_allowlist`).
- **Sidecar (`node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs`):** `7 passed; 0 failed`.
- **Frontend (`cd apps/aegis-2.4.0-rc1 && npm test`):** `20 passed; 0 failed`.
- **Backend API (`/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q`):** `61 passed` (1 deprecation warning).
- **QML Lint (`/usr/lib/qt6/bin/qmllint apps/overlay/src/LiveScreenLayer.qml apps/overlay/src/AegisOverlay.qml`):** exited `0` (0 warnings in `LiveScreenLayer.qml`).
- **Live Sidecar Gemini Free-Tier Smoke Test:** `converse` with `gemini-3.5-flash-lite` returned `ok: true`, `provider: "gemini"`, `provider_status: "enabled"`.
