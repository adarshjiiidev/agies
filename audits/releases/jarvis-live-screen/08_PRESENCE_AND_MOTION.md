# 08 — Presence & Motion

## 1. Single Authoritative PresenceManager
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/presence.rs` owns all transitions (`generation` counter, `try_auto_hide` stale-timer protection, `set_bubble`, `set_selection_mode`, `set_cursor_pos`, `set_fullscreen_app`).
- Smooth spring-like placement (`SmoothedAnimation { velocity: 650 }`) keeps the sidekick in the top-right safe area and shifts cleanly to the opposite side when `hyprctl cursorpos -j` reports the pointer within `140px` while idle.
- Fullscreen applications (`fullscreen > 0` from `hyprctl activewindow -j`) transition presence to `paused` and suppress decorative motion.
