# 01 — Upstream Jarvis Comparison (`EricTechPro/jarvis@af7465f`)

- **Upstream Checkout:** `/home/adarshjii/Projects/jarvis-upstream` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`, AGPL-3.0-only)
- **Observed Upstream Behavior (`showcase/tauri/src-tauri/src/main.rs`):**
  - Tray icon (`"jarvis"`) toggles/opens a floating panel (`show_panel(app, rect, toggle)`) positioned near the tray/screen, with blur-aware closing and single-instance protection.
  - Node sidecar (`gg-agent`) communicates over line-delimited stdio and owns assistant conversation/tool loops, while Rust owns native windowing, tray, and shortcuts.
  - Linux Wayland limitations are explicitly acknowledged: X11 modifier/key hooks (`mods_from_x11`) do not work reliably across Wayland compositors without compositor cooperation.
- **AEGIS Adaptation:**
  - Uses Hyprland's native compositor binding (`ALT + space` in `~/.config/hypr/user.lua`) connected to a `0600` Unix domain socket (`$XDG_RUNTIME_DIR/aegis-companion.sock`) in `aegis-desktop` for instant, zero-duplicate-process floating companion toggle.
  - Preserves AEGIS FastAPI (`127.0.0.1:8770`) as the single governance authority and keeps `127.0.0.1:8765` untouched.
  - **Note on Shortcut:** `ALT+SPACE` is the requested AEGIS global shortcut, not an assumed upstream Linux default.
