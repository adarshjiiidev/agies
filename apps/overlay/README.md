# AEGIS Native Overlay (`apps/overlay`)
Real **native Wayland layer-shell** surface via **Quickshell 0.3.2** (`qs -p src/AegisOverlay.qml`). NOT a website.
- `WlrLayershell.layer=Overlay`, `exclusiveZone=0`, `keyboardFocus` toggle.
- Transparency `color:"transparent"`, panel alpha `panelOpacity`.
- **Click-through = native Wayland input region**, not CSS: `mask` (`Quickshell Region`) empty vs `Region{item:panel}`. (CSS `pointer-events` would NOT suffice.)
- **Global shortcuts** `Quickshell.Hyprland GlobalShortcut` (`aegis-overlay:*`); recovery works in click-through; nothing auto-overwrites user binds. See `integrations/ryoku/shortcuts/`.
- One AEGIS backend (loopback); no second DB; no secrets in QML; no raw hyprctl/uinput; no auto screen/audio reading.
- No model provider in QML; Gemini via AEGIS `/api/v1` with key server-side.
## Verified here
`qs -p apps/overlay/src/AegisOverlay.qml` → "Configuration Loaded" on live Wayland/Hyprland; no QML errors. 
## NOT verified here (honest)
real click-through against underlying apps (no input injection; not claimed); screenshots; installed native full app; Gemini live.
