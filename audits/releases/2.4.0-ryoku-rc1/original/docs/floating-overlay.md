# AEGIS Always-Floating Transparent Overlay Guide

## Quick Reference
- **Show / Hide Overlay**: `Alt+Shift+A` or `./bin/aegis overlay toggle`
- **Toggle Click-Through / Recover Interactive Mode**: `Alt+Shift+C`, click **CLICK-THROUGH ON · Recover** in the Ryoku Top Bar, or run `./bin/aegis overlay interactive`
- **Expand / Collapse Gemini Chat**: `Alt+Shift+E`
- **Set Opacity (`30%–100%`)**: Use the Glass slider in the overlay or run `./bin/aegis overlay opacity 78`

## Wayland Layer-Shell & Click-Through Implementation
- **Layer Namespace**: `aegis-overlay` (`WlrLayer.Overlay`, `exclusiveZone: 0`).
- **Input Region Mask**:
  - In **Interactive Mode** (`overlay.interactive = true`, `overlay.clickThrough = false`), `waylandInputRegionMode` is `FULL_PANEL_RECT`, allowing direct text entry, context pill toggling, and dragging.
  - In **Click-Through Mode** (`overlay.clickThrough = true`), `waylandInputRegionMode` is `EMPTY_CLICK_THROUGH_REGION` (`pointer-events-none` in the web desktop / `0x0` `Region` mask in Quickshell QML), allowing all clicks and drags to pass directly through the translucent overlay to the underlying application window.
