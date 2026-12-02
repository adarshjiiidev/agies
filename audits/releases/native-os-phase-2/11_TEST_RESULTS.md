# 11 — Phase II Test Results

Executed on **2026-12-02**:

| Suite | Command | Result |
| --- | --- | --- |
| Rust Native Host + Audio + Portal + Hyprland | `cargo test --manifest-path apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/Cargo.toml` | **24 passed, 0 failed** |
| Node Sidecar + MCP Supervisor | `node --test apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/*.test.mjs` | **2 passed, 0 failed** |
| FastAPI Authority Suite | `/home/adarshjii/Projects/agies/.venv/bin/pytest apps/api/tests/ -q` | **61 passed, 0 failed** |
| Frontend Suite | `cd apps/aegis-2.4.0-rc1 && npm test` | **20 passed, 0 failed** |
| Quickshell QML Lint | `/usr/lib/qt6/bin/qmllint apps/overlay/src/AegisOverlay.qml apps/overlay/src/JarvisTheme.qml` | **Exit 0** |
| Tauri Release Build | `cargo tauri build` | **Exit 0** — AppImage (`104.36 MiB`), DEB (`5.61 MiB`) |
| Live PipeWire Audio | `pw-record` (1.2 s) + `pw-play` + cleanup | **Pass** (`36,170` B WAV recorded & played, exit 0) |
| Live Hyprland & Portal DBus | `hyprctl activewindow/activeworkspace/monitors -j` + `gdbus introspect` | **Pass** (`org.freedesktop.portal.Screenshot` reachable) |
| Live Systemd Activation & Restart | `scripts/aegis-native-os-install.sh --activate` + `systemctl --user restart` | **Pass** (`active (running)`, mapped in Hyprland, 1 sidecar, 0 orphans) |
