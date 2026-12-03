# 16 — Regression Test Results

- **Rust (`cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml -q`):** `35 passed; 0 failed; 0 ignored`.
- **Sidecar (`node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs`):** `11 passed; 0 failed`.
- **Frontend (`cd apps/aegis-2.4.0-rc1 && npm test`):** `20 passed; 0 failed`.
- **Backend API (`/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q`):** `65 passed`.
- **QML Lint (`/usr/lib/qt6/bin/qmllint apps/overlay/src/LiveScreenLayer.qml apps/overlay/src/AegisOverlay.qml`):** exited `0` (0 warnings in `LiveScreenLayer.qml`).
