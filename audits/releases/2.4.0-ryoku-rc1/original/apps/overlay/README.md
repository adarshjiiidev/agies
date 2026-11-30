# AEGIS Always-Floating Transparent Overlay (`apps/overlay`)

## Overview
The **AEGIS Always-Floating Transparent Overlay** provides a persistent, semi-transparent glass companion window that floats above normal desktop applications and supports both **Interactive Mode** and **Click-Through Mode**.

## Architecture & Wayland Protocol Implementation
1. **Wayland Layer-Shell Surface (`apps/overlay/src/aegis-overlay.qml`)**:
   - Uses `Quickshell.Wayland` (`WlrLayershell.namespace: "aegis-overlay"`, `WlrLayershell.layer: WlrLayer.Overlay`, `exclusiveZone: 0`).
   - Synchronizes state bidirectionally with `http://127.0.0.1:3000/api/aegis/overlay` and SSE `/api/aegis/events/stream`.
2. **Real Click-Through Mode (`wl_surface.set_input_region`)**:
   - When `overlay.clickThrough = true`, the surface sets its input mask to an empty zero-size `Region` (`waylandInputRegionMode = "EMPTY_CLICK_THROUGH_REGION"`), allowing all mouse clicks, drags, and scroll events to pass directly through the translucent overlay to the underlying application window.
   - When `overlay.clickThrough = false` (`overlay.interactive = true`), the surface restores `waylandInputRegionMode = "FULL_PANEL_RECT"` so the user can type prompts, click Gemini Interactions API controls, adjust the opacity slider (`30%–100%`), or toggle context pills.
3. **Fail-Safe Click-Through Recovery**:
   - Because an overlay in click-through mode does not intercept pointer clicks on its body, interactive mode can always be recovered via:
     - **Global Keyboard Shortcut**: `Alt+Shift+C`
     - **Ryoku Quickshell Top Bar Pill**: Clicking the `CLICK-THROUGH ON (Recover)` button in the top bar
     - **CLI Command**: `aegis overlay interactive`
