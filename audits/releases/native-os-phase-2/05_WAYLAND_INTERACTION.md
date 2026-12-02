# 05 — Controlled Wayland Interaction & Visual Guide

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/hyprland.rs` (`switch_workspace`, `toggle_floating`, `toggle_fullscreen`, `unsupported_input_action`, `VisualGuideStep`)
- **Safe Operations Supported:**
  - Allowlisted application launch (`os_launch_app`)
  - Validated window focus (`os_focus_window`)
  - Workspace switching (`hyprland_workspace` with strict `is_valid_workspace_id`)
  - Floating / fullscreen toggles (`hyprland_toggle_floating`, `hyprland_toggle_fullscreen`)
  - Desktop notifications (`os_notify` via sanitized `notify-send`)
  - Visual guidance (`hyprland_visual_guide` emitting `visual-guide` event with `step_number`, `label`, `instruction`, `x`, `y`, `width`, `height`)
- **Blocked Unsafe Input Injection:**
  - `os.click`, `os.type`, and `os.shell` remain `blocked`.
  - `hyprland_input_action` audits `native.hyprland.blocked_input` and returns `unsupported_on_current_compositor: '...' requires unsafe input injection; use visual_guide instead`.
  - No `uinput`, `ydotool`, root input daemon, or X11 XTest workaround is installed.
- **Status:** **Implemented and tested** (`hyprland::tests::input_injection_is_explicitly_unsupported`, `native::tests::capabilities_have_complete_safety_metadata`).
