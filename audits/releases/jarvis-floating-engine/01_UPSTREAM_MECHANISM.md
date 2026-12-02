# 01 — Upstream Mechanism (`EricTechPro/jarvis@af7465f`)

- **Inspected Upstream Files:**
  - `showcase/tauri/src-tauri/src/main.rs` (`SIDEKICK_OVERLAY`, `PANEL_LABEL`, `show_panel`, `hide_panel`, `build_overlays`, `move_sidekick_to`, `follow_cursor`, `set_hit_rects`)
  - `showcase/tauri/src-tauri/src/linux.rs` (`GDK_BACKEND=x11`, dynamic X11 `set_hit_rects` input shaping)
  - `showcase/jarvis/host.js` (`panelRect`, `inkRects`, `hitTest`, `working`, `summon`)
  - `showcase/jarvis/agent.js` (`presence` state machine, `setAuto`, `working`, `show`, `hide`, `toggle`, `summon`)
- **Crucial Wayland Difference:** Upstream forces `GDK_BACKEND=x11` (XWayland) on Linux to use X11 input-shape rectangles and cursor polling. AEGIS stays **native Hyprland/Wayland**, keeping passive visual stages (`HighlightLayer.qml`, `SidekickPresence.qml`) click-through via `WlrLayershell` `mask: Region { width: 0; height: 0 }` and keeping the interactive conversational popup in its own bounded Tauri window (`460x420`).
- **AGPL-3.0 Attribution:** Preserved from `EricTechPro/jarvis@af7465f849d64f9bfffef4519e50ca0d4670e23e`.
