# OVERLAY_VERIFICATION — AEGIS 2.4.1

Existing Quickshell overlay `apps/overlay` **unchanged**; `BeneathTestWindow.qml` + `clickthrough-manual-test.md` **preserved**. Not installed/replaced; not started as service. Ryoku config untouched.

## Automated (executed)
- `qmllint` `apps/overlay/src/AegisOverlay.qml` + `BeneathTestWindow.qml`: **no diagnostics** (this qmllint exits 255 when silent; syntax valid). 
- `qs -p apps/overlay/src/AegisOverlay.qml`: **"Configuration Loaded"**, no QML errors (live Wayland/Hyprland; harmless textinput warning). 
- QML layer-shell namespace `aegis-overlay`, `WlrLayer.Overlay`, `exclusiveZone=0`, keyboardFocus toggle, transparency, always-on-top, interactive vs native click-through (`Region`/input region), `BeneathTestWindow`, hotkey conflict detection, **no secrets, no raw hyprctl/uinput/IPC**, loopback. Hyprland 0.57.2 + Quickshell 0.3.2 + Ryoku 1.1.0. 

## Physical click-through: **MANUAL_VERIFICATION_REQUIRED**
We did **NOT** simulate or claim physical click-through. We cannot inject input / physically verify in this context. 

### Exact manual test procedure (graphical session + `qs`)
1. `qs -p apps/overlay/src/AegisOverlay.qml` (and `qs -p apps/overlay/tests/BeneathTestWindow.qml` beneath). 
2. Open AEGIS overlay above another app. **Verify transparency.** **Verify always-on-top.** 
3. **Interactive mode:** click + type inside AEGIS. **Verify input to AEGIS.** 
4. **Enable click-through.** **Click underlying app through transparent overlay.** **Verify overlay does NOT steal pointer input.** 
5. **Switch back to interactive.** **Verify input restored.** (Global shortcut recovery in click-through; no auto-overwrite user binds; conflict detection.) 
6. Record result. Until done: `MANUAL_VERIFICATION_REQUIRED`. 
See `apps/overlay/tests/clickthrough-manual-test.md`. 
