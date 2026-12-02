# 10 — Test Results (On-Screen AI & Visual Intelligence)

Executed on **2026-12-02**:

| Suite | Command | Result |
| --- | --- | --- |
| Rust Native Host + Audio + Portal + Hyprland + Screen Intel | `cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml` | **28 passed, 0 failed** |
| Node Sidecar + MCP + Screen Vision | `node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs` | **4 passed, 0 failed** |
| FastAPI Authority Suite | `/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q` | **61 passed, 0 failed** |
| Frontend Suite | `cd apps/aegis-2.4.0-rc1 && npm test` | **20 passed, 0 failed** |
| Quickshell QML Lint | `/usr/lib/qt6/bin/qmllint apps/overlay/src/HighlightLayer.qml apps/overlay/src/AegisOverlay.qml apps/overlay/src/JarvisTheme.qml` | **Exit 0** |
| Live Quickshell Layer-Shell Smoke | `quickshell -p apps/overlay/src/AegisOverlay.qml` + `hyprctl layers -j` | **Pass** (`aegis-jarvis-overlay` & `aegis-highlight-layer` mapped, 0 stderr errors) |
| Live Desktop Capture + Tesseract OCR | `grim -o eDP-1` + `tesseract stdout --psm 6 tsv` + unlink | **Pass** (`1920x1080`, `696,525` B PNG, `383` OCR tokens, ephemeral PNG unlinked) |
| Tauri Release Build | `cargo tauri build` | **Exit 0** — AppImage (`104.41 MiB`), DEB (`5.64 MiB`) |
