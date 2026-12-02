# 10 — Pointer & Shortcut Capabilities

## 1. Honest Wayland Input Model
- Passive cursor coordinates (`hyprctl cursorpos -j`) are read-only and polled at `450ms` only while `PresenceManager.visible` is true (`cursor_x`/`cursor_y` updated only on `>= 6px` movement).
- Freehand screen selection arms `LiveScreenLayer.qml`'s `MouseArea` (`mask: fullRegion`, `WlrKeyboardFocus.OnDemand`) ONLY during `screen-select` / `screen-mark-start`, and disarms immediately on release, right-click, or `Escape`.
- No raw `/dev/input`, `evdev`, or `GDK_BACKEND=x11` workarounds are used.
- Control socket (`$XDG_RUNTIME_DIR/aegis-companion.sock`) supports `screen-select`, `screen-mark-start`, `screen-mark-stop`, `screen-capture`, `screen-cancel`, `screen-clear`, and `screen-submit`.
