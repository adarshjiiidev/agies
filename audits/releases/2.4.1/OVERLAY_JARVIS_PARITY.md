# OVERLAY_JARVIS_PARITY — AEGIS 2.4.1

## Architecture decision (inspected, not assumed)
`qs --version` → Quickshell 0.3.2; Hyprland 0.57.2; live `WAYLAND_DISPLAY=wayland-1`. No QtWebEngine / WebView QML module installed (`find /usr/lib/qt/qml ... webengine/webview` → none; `pacman -Q | grep -i webengine` → none). **The overlay remains a native QML Wayland layer-shell surface**, sharing `JarvisTheme.qml` tokens + the FastAPI API contract with the full frontend. No second WebView, no second server, no privileged IPC.

## Visual parity implemented
`apps/overlay/src/AegisOverlay.qml` rebuilt around the Jarvis language:
- `JARVIS` Doto wordmark + `AEGIS` badge + status LED; teal LED dot-grid background; no earlier generic blue `#58a6ff` palette.
- Jarvis-style **LED orb** drawn on `Canvas` (rotating point-sphere with lit accents), matching `showcase/jarvis/jarvis.js` globe.
- Compact surface: assistant presence, "Ask Jarvis…" input (honest `Cloud AI: not_configured` — no fake reply, no local model), status line, Expand control.
- Expanded surface: 2-column Jarvis nav (`Home, Chat, Agents, Research, Learning, Projects, Engineering, Diagnostics, Settings`) + honest notices: defined agents ≠ active workers; cloud disabled until eligibility/consent; click-through `MANUAL_VERIFICATION_REQUIRED`; higher panel opacity for legibility.
- Shared tokens file `JarvisTheme.qml`; colors/fonts/spacing mirror `jarvis-tokens.json` / `jarvis-design.css`.

## Behavior preserved
- Transparent `PanelWindow`, `WlrLayer.Overlay` always-on-top (or Top when disabled), `exclusiveZone: 0`, top-right anchoring.
- Native input region: `Region` empty in click-through, panel rect in interactive; `WlrKeyboardFocus` toggles.
- Global shortcuts: toggle overlay, toggle click-through (recovery), toggle compact, hide; no raw hyprctl/uinput.
- Loopback health via `curl -fsS http://127.0.0.1:8770/api/v1/health` (public, no secrets/prompts). **8765 untouched.**

## Verification (executed)
- `qmllint apps/overlay/src/JarvisTheme.qml apps/overlay/src/AegisOverlay.qml apps/overlay/tests/BeneathTestWindow.qml` → no diagnostics.
- `qs -p apps/overlay/src/AegisOverlay.qml` → **Configuration Loaded**, no QML errors after fixes.
- Live Wayland screenshots: `screenshots/overlay-compact.png`, `screenshots/overlay-expanded.png` via `grim -o eDP-1` while the overlay was briefly loaded.
- Test instances killed; **`aegis-overlay.service` remains inactive/disabled** (no native acceptance claimed).

## Not claimed
Physical click-through (`MANUAL_VERIFICATION_REQUIRED`) — no real click reaching an underlying app was performed. Hotkey conflict scan/manual Wayland test still required. No claim of persistent overlay installation in this phase.
