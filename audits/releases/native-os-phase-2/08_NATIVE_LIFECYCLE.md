# 08 — Native Lifecycle & Restart Safety

- **Single Instance:** `tauri_plugin_single_instance::init` focuses `"main"` on duplicate launch.
- **Process Supervision:**
  - `aegis-native-companion.service` (`Type=simple`, `Restart=on-failure`, `RestartSec=3`) runs under `graphical-session.target` with `WAYLAND_DISPLAY`, `XDG_RUNTIME_DIR`, `DBUS_SESSION_BUS_ADDRESS`, and `HYPRLAND_INSTANCE_SIGNATURE` present in `systemctl --user show-environment`.
  - Sidecar supervision (`sidecar.rs`) uses `generation` counters and bounded backoff (`[1, 3, 10]` s within `300s`).
  - On exit (`RunEvent::Exit` / `ExitRequested`), `main.rs` stops `audio::AudioState` (`pw-play`, `pw-record` with discard) and `sidecar::stop_sidecar`.
- **Restart Verification:** `systemctl --user restart aegis-native-companion.service` cleanly replaced sidecar PID `20172` with `20743` with 0 orphan processes.
- **Offline / Provider-Unavailable Behavior:** Tray, diagnostics, Hyprland awareness, and local governance remain operational when `provider_not_configured: true`; no mock AI responses are generated.
