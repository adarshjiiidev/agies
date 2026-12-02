# 13 — Test Results

All tests below were executed on **2026-12-02** after final code edits:

| Suite | Command | Result |
| --- | --- | --- |
| Rust Native Host & Capabilities | `cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml` | **13 passed, 0 failed** (0 warnings) |
| Node Stdio Sidecar Protocol | `node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.mjs` | **1 passed, 0 failed** (covers ready, health, tools/list, ASK denial, SAFE call, cancel, unknown method, malformed JSON, >1 MiB line rejection, token redaction) |
| FastAPI Authority Suite | `/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q` | **61 passed, 0 failed** (1 deprecation warning) |
| Jarvis / AEGIS Frontend Suite | `cd apps/aegis-2.4.0-rc1 && npm test` | **20 passed, 0 failed** |
| Quickshell Overlay QML Lint | `/usr/lib/qt6/bin/qmllint apps/overlay/src/AegisOverlay.qml apps/overlay/src/JarvisTheme.qml` | **Exit 0** (1 non-fatal property warning) |
| Tauri Release + Bundle Build | `cd apps/aegis-2.4.0-rc1/apps/desktop/src-tauri && cargo tauri build` | **Exit 0** — built `aegis-desktop`, AppImage (104.30 MiB), DEB (5.53 MiB) |
| Live Hyprland Acceptance | Launched `target/release/aegis-desktop` on `wayland-1` | Window mapped (`aegis-desktop`, `mapped=True`), sidecar spawned, no TCP listener, `SIGKILL` crash recovery respawned new sidecar PID, `SIGTERM` exited cleanly with 0 orphan sidecars, `8765` untouched |
