# 03 — Final Surface Architecture

## 1. Overview
AEGIS adapts the upstream `EricTechPro/jarvis` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`) four-surface floating assistant architecture natively for Ryoku Linux + Hyprland + Wayland without forcing `GDK_BACKEND=x11` (XWayland).

## 2. Four Coordinated Native Surfaces
1. **Surface A — Sidekick Presence Orb (`apps/overlay/src/SidekickPresence.qml`)**
   - Native Wayland layer-shell `PanelWindow` (`WlrLayer.Overlay`, `namespace: "aegis-sidekick-presence"`, `WlrKeyboardFocus.None`, `WlrLayershell.exclusiveZone: 0`).
   - Strictly click-through (`mask: Region { width: 0; height: 0 }`) so it never steals pointer or keyboard focus from active user applications.
   - Watches `/tmp/opencode/aegis-presence-state.json` via Quickshell `FileView` (`watchChanges: true`), rendering the active presence state (`summoned`, `listening`, `transcribing`, `thinking`, `tool_running`, `screen_analyzing`, `speaking`, `waiting_for_user`, `error`, `idle`) and live RMS amplitude halo.
2. **Surface B — Conversational Popup (`?surface=compact`)**
   - Tauri `460x420` `always_on_top` window (`label: "compact"`), close-to-hide, summoned/dismissed via `$XDG_RUNTIME_DIR/aegis-companion.sock` (`toggle`, `show`, `hide`, `summon`, `dismiss`, `ptt-start`, `ptt-stop`, `interrupt`).
   - Updates `PresenceManager` (`set_popup_visible`, `summon`, `dismiss`) and receives `"presence-state"` and `"ctl-action"` Tauri events.
3. **Surface C — Full-Screen Visual Stage (`apps/overlay/src/HighlightLayer.qml`)**
   - Native Wayland `WlrLayer.Overlay` (`namespace: "aegis-highlight-layer"`, `WlrKeyboardFocus.None`, `mask: Region { width: 0; height: 0 }`).
   - Watches `/tmp/opencode/aegis-overlay-state.json` and draws bounding boxes, corner target reticle rings, and clamped numbered badges.
4. **Surface D — Workspace / Command Centre (`?surface=main`, `?surface=expanded`)**
   - Full `1440x900` Command Centre (`main`) and `1100x760` Workspaces (`expanded` / `--ctl panel`).
