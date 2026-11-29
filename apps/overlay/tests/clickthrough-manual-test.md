# Physical click-through test (NOT auto-verified; no unsafe input injection)
A `BeneathTestWindow.qml` test target is included. On a real Ryoku/Hyprland session, WITHOUT injecting input programmatically:
1. `qs -p apps/overlay/src/AegisOverlay.qml` and `qs -p apps/overlay/tests/BeneathTestWindow.qml`.
2. Confirm overlay above target; transparency; always-on-top.
3. Interactive: click AEGIS input; type; it works; underlying does NOT receive.
4. Toggle click-through (global shortcut; not mouse on overlay). Confirm overlay visible.
5. **With your mouse**, click underlying button → counter increments; click text field + type; scroll; focus stays underlying.
6. Global shortcut → interactive; overlay still visible.
7. Hide/show; mode restored.
Capture real screenshots. Mark `verified` ONLY with this evidence; else `not_verified`.
