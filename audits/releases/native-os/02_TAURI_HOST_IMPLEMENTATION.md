# 02 — Tauri Host Implementation

- **Manifest:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/tauri.conf.json` (`identifier: org.ryoku.aegis.desktop`, `version: 2.4.1`, `csp` restricts `connect-src` to `'self' http://127.0.0.1:8770`, bundles `../sidecar/aegis-sidecar.mjs` as a resource).
- **Entrypoint:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/main.rs`
  - **Single instance:** `tauri_plugin_single_instance::init` brings `"main"` to focus if launched again.
  - **System tray (`build_tray`):** Uses `MenuItem::with_id` for `"show"`, `"compact"`, `"expanded"`, `"restart"`, and `"quit"`, plus left-click to show/focus `"main"`.
  - **Window lifecycle (`show_surface`, `open_surface`, `hide_surface`, `on_window_event`):** Supports `"main"` (1440×900), `"compact"` (380×260, `?surface=compact`), and `"expanded"` (1100×760, `?surface=expanded`). Closing `"main"` intercepts `WindowEvent::CloseRequested`, hides the window, and calls `api.prevent_close()` so tray presence persists; `"quit"` or `quit_app` stops the sidecar and calls `app.exit(0)`.
  - **Global shortcut:** Registers `Ctrl+Alt+Shift+A` via `tauri_plugin_global_shortcut` to toggle `"main"` visibility, auditing success or conflict (`native.shortcut`) without overwriting Hyprland user bindings.
  - **Audit (`audit_native`):** Appends redacted JSONL records to `~/.local/share/aegis/native-audit.jsonl` with `"redacted": true`; never logs prompt text, tokens, or screenshot contents.
- **Bundles built:**
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (104.30 MiB)
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (5.53 MiB)
