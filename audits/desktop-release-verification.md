# Desktop Release Verification (honest)

Scope note: This verifies what is actually evidenced here. NOT claiming full Phase 1–24 completion, NOT a packaged full native app, NOT installed on system, NOT click-through empirical test, NOT screenshots, NOT Gemini live. The appended token in chat is NOT echoed/committed/logged; NOT verified; NOT enabled. 

## What IS verified
- Live desktop: `XDG_SESSION_TYPE=wayland`, `WAYLAND_DISPLAY=wayland-1`, `XDG_CURRENT_DESKTOP=Hyprland`, `XDG_RUNTIME_DIR=/run/user/1000`. 
- **Ryoku v1.1.0**; compositor **hyprland v0.57.2**; **quickshell 0.3.2**; Qt6; cargo+rustc; systemd user available. 
- Ports: pre-existing `aegis` pid1100 on **127.0.0.1:8765 UNTOUCHED**; ours on **8770**; no duplicate service. 
- **Native transparent always-on-top overlay** `apps/overlay/src/AegisOverlay.qml`: `qs` → "Configuration Loaded", no QML errors; `WlrLayer.Overlay`; `exclusiveZone=0`; `keyboardFocus`; native input `mask`/Region click-through wiring present; **Hyprland GlobalShortcut** registered (`aegis-overlay:*`); nothing auto-written to user config. 
- **Ryoku plugin** `integrations/ryoku/plugin` validated **0 blocking/0 warnings** (not `--yes` installed; no system mutation). 
- **AEGIS core tests**: **46 passed**. Gemini provider adapter added; `not_configured` truthful; key server-side; no echo/commit; local-only blocks external. 
- **Jarvis full UI** preserved; native overlay is separate (not a website substitute for the app); full native app packaging is a documented gap.

## Honest blockers / NOT claimed
- **Full packaged native app** (Tauri/etc.) NOT built/installed; full app currently served UI + native overlay; `apps/desktop/native` packaging is scaffold/gap. 
- **Click-through NOT empirically verified** against real underlying apps (no input injection; mask wiring present; `qs` load OK). 
- **No screenshots / pixel diffs** (no screenshot capture in env). 
- **Gemini NOT configured/verified**: no validated key injected; NOT making external calls; local-only; external requires enable+consent+per-request; key format not confirmed `AIza`; pasted-in-chat secrets are discouraged (not stored/echoed). 
- **Native install/autostart/update/uninstall NOT executed**; systemd unit provided, not enabled; `ryoku plugin add --yes` not run; no protected writes. 
- Performance not measured; PentAGI blocked; no legal clearance. 

## Secret handling
User-appended token in chat is treated as a secret: **not echoed, not committed, not logged, not placed in frontend/QML/env, not persisted by us, not verified**. To use Gemini, store the key server-side in protected storage (not chat) e.g. `POST /api/v1/providers/gemini/secret`, enable provider + explicit consent, disable local-only, then test — still no claim of success without a real verified call.
