# 04 — Wayland & Hyprland Desktop Awareness

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/hyprland.rs`
- **Tauri IPC Commands:** `hyprland_snapshot`, `hyprland_apps`, `hyprland_workspace`, `hyprland_toggle_floating`, `hyprland_toggle_fullscreen`

## Implemented Capabilities
- **Active Window & Workspace Snapshot (`snapshot()`):** Queries `hyprctl activewindow -j`, `hyprctl activeworkspace -j`, `hyprctl workspaces -j`, `hyprctl monitors -j`, and `hyprctl clients -j` (verified live on `HYPRLAND_INSTANCE_SIGNATURE`: `activewindow` 1010 B, `activeworkspace` 394 B, `monitors` 1355 B).
- **Application Discovery (`discover_applications()`):** Parses `[Desktop Entry]` metadata (`id`, `name`, `icon`, `categories`, `NoDisplay`/`Hidden`) from `/usr/share/applications` and `~/.local/share/applications`, marking `approved` against `APP_ALLOWLIST`.
- **Safe Application Launch & Focus:** `os_launch_app` and `os_focus_window` (`native.rs`) enforce `APP_ALLOWLIST` and `0x[0-9a-fA-F]+` window address validation without shell interpolation.
- **Status:** **Implemented and runtime-tested** on live Hyprland session.
