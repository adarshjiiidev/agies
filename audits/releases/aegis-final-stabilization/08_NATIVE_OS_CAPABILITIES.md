# 08 — Native OS Capabilities

- **Hyprland & Wayland (`hyprland.rs`, `native.rs`):** Active window/workspace/monitor snapshots, XDG `.desktop` discovery, allowlisted app launch, validated window focus, workspace switching, notifications.
- **Blocked:** `os.click`, `os.type`, `os.shell` remain `BLOCKED_BY_POLICY` (`unsupported_on_current_compositor`).
