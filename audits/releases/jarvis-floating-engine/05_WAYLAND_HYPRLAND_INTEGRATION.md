# 05 — Wayland & Hyprland Integration

## 1. Native Wayland Layer-Shell Compliance
- AEGIS does **not** force `GDK_BACKEND=x11` or XWayland hacks (unlike upstream `jarvis-upstream/showcase/tauri/src-tauri/src/linux.rs`).
- Quickshell `AegisOverlay.qml`, `SidekickPresence.qml`, and `HighlightLayer.qml` all use `Quickshell.Wayland` (`WlrLayer.Overlay`, `WlrKeyboardFocus.None` for passive surfaces, `Region` input masks).
- `SidekickPresence.qml` and `HighlightLayer.qml` use `mask: Region { width: 0; height: 0 }` for zero pointer interception.
- Window metadata and workspace/monitor snapshots continue to use `hyprland::snapshot()` and `screen_intel::focused_monitor_geometry()`.
