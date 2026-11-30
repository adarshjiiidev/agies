# AEGIS Native Overlay — Manual & Empirical Click-Through Verification Procedure

**Target Environment:** Target B — Local Ryoku Linux Machine (`Wayland` + `Hyprland` + `Quickshell`)  
**Overlay File:** `apps/overlay/src/AegisOverlay.qml`  
**Underlying Probe Window:** `apps/overlay/tests/BeneathTestWindow.qml`  
**Target A Status:** `not_tested` (Google AI Studio runs in a cloud container without a Wayland compositor; CSS `pointer-events: none` is verified in Target A, but native Wayland `wl_surface.set_input_region` requires Target B execution).

---

## 1. Pre-Flight Check on Ryoku Linux

Run the following in a Ryoku terminal:

```bash
echo "Session: $XDG_SESSION_TYPE | Wayland: $WAYLAND_DISPLAY | Desktop: $XDG_CURRENT_DESKTOP"
quickshell --version
hyprctl version
```

Expected: `XDG_SESSION_TYPE=wayland`, non-empty `WAYLAND_DISPLAY`, and Quickshell + Hyprland installed.

---

## 2. Step-by-Step Empirical Click-Through Test

1. **Start AEGIS Backend on Port 8770** (Confirming pre-existing service on `127.0.0.1:8765` is untouched):
   ```bash
   AEGIS_PORT=8770 ./bin/aegis start
   ```
2. **Launch the Underlying Probe Window (`BeneathTestWindow.qml`)**:
   ```bash
   qml6 apps/overlay/tests/BeneathTestWindow.qml &
   ```
   Move `BeneathTestWindow` to the bottom-right corner of the monitor where `AegisOverlay.qml` docks.
3. **Launch `AegisOverlay.qml` via Quickshell**:
   ```bash
   AEGIS_API_URL=http://127.0.0.1:8770 quickshell -p apps/overlay/src/AegisOverlay.qml &
   ```
4. **Verify Interactive Mode Blocking (`clickThrough=false`)**:
   ```bash
   AEGIS_API_URL=http://127.0.0.1:8770 ./bin/aegis overlay interactive
   ```
   Click on the overlay where it overlaps the `CLICK THROUGH OVERLAY HERE` button. Verify that `BeneathTestWindow` counter stays `0` (overlay consumes the click).
5. **Enable Native Click-Through (`clickThrough=true`)**:
   ```bash
   AEGIS_API_URL=http://127.0.0.1:8770 ./bin/aegis overlay click-through
   ```
   Verify the overlay badge switches to `CLICK-THROUGH (EMPTY_CLICK_THROUGH_REGION)`.
6. **Click Physically Through the Overlay**:
   Click directly through the translucent overlay onto the `CLICK THROUGH OVERLAY HERE` button underneath.
   Verify:
   - `BeneathTestWindow` logs `[AEGIS_BENEATH_PROBE_PASS] clickCounter=1` in stdout.
   - The button counter increments to `1`.
7. **Verify Keyboard/Bar Recovery Back to Interactive Mode**:
   Press `Alt+Shift+C` (or click the Ryoku top-bar AEGIS plugin recovery button / run `./bin/aegis overlay interactive`) and verify the overlay accepts pointer focus again.
8. **Capture Real Desktop Screenshots**:
   ```bash
   mkdir -p artifacts/desktop/screenshots
   grim artifacts/desktop/screenshots/overlay-clickthrough-verified.png
   ```
