# 02 — Native Floating Overlay (`AegisOverlay.qml` & `HighlightLayer.qml`)

- **Sources:** `apps/overlay/src/AegisOverlay.qml`, `apps/overlay/src/HighlightLayer.qml`, `apps/overlay/src/JarvisTheme.qml`
- **Two Coordinated Surfaces:**
  - **Surface A (`aegis-jarvis-overlay`):** Compact/expanded Jarvis companion panel (`PanelWindow`) with `mask: root.clickThrough ? emptyRegion : interactiveRegion`, `WlrLayer.Overlay`, and `GlobalShortcut` controls.
  - **Surface B (`aegis-highlight-layer`):** Full-monitor transparent highlight layer (`HighlightLayer.qml`) with `WlrKeyboardFocus.None` and `mask: Region { width: 0; height: 0 }` so passive highlights never steal focus or intercept clicks.
- **State Feed:** `FileView` watches `/tmp/opencode/aegis-overlay-state.json` (`0600`) written atomically by `screen_intel::write_overlay_state`; expires stale highlights after `ttl_ms = 120000`.
- **Verification:**
  - Qt6 `qmllint`: Exit 0.
  - Live Hyprland layer-shell test (`quickshell -p apps/overlay/src/AegisOverlay.qml`): `hyprctl layers -j` confirmed both `aegis-jarvis-overlay` and `aegis-highlight-layer` mapped with zero `stderr` errors.
  - Physical click-through pointer test: **MANUAL_VERIFICATION_REQUIRED** (overlay systemd service remains disabled until user performs `apps/overlay/tests/clickthrough-manual-test.md`).
