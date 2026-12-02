# 01 — Upstream macOS Jarvis Architecture

**Pinned Reference:** `/home/adarshjii/Projects/jarvis-upstream` (`https://github.com/EricTechPro/jarvis`, branch `main`, commit `af7465f849d64f9bfffef4519e50ca0d4670e23e`, AGPL-3.0-only).

## 1. Native Full-Screen Overlay Host (`showcase/tauri/src-tauri/src/{main.rs,fullscreen.rs,snapshot.rs,linux.rs}`)
- **`build_overlays(app)` (`main.rs:1071`):** Builds one transparent, undecorated, always-on-top, non-focusable (`focused(false)`, `focusable(false)`, `skip_taskbar(true)`, `visible_on_all_workspaces(true)`) overlay window (`overlay-*`) per monitor, calling `set_ignore_cursor_events(true)` initially.
- **Monitor Topology (`watch_screens`):** Polls every 3s and rebuilds overlays when `(pos, size, scale)` or monitor set changes.
- **Routing (`to_overlays`):** Routes sidecar events (`window.__jarvisHost && __jarvisHost(<msg>)`) to all `overlay-*` windows. Moves `SIDEKICK_OVERLAY` across monitors via `move_sidekick_to` and `follow_cursor`.
- **Hit Regions & Typing (`set_hot`, `set_hit_rects`, `set_typing`):**
  - macOS toggles `set_ignore_cursor_events(!hot)` dynamically; Linux X11/XWayland builds `cairo::Region` input shapes via `set_hit_rects` (up to 600 rects, 12x12 run-length merged) and `_NET_ACTIVE_WINDOW` activation.
  - `set_typing(on)` temporarily grants keyboard focus when an input bubble is open and restores previous app focus on dismissal.
- **Fullscreen & Screenshot Protection:**
  - `over_fullscreen` (`NSWindowCollectionBehaviorFullScreenAuxiliary`, level 26) + `fullscreen::watch` (500ms poll for fullscreen games, forcing click-through).
  - `snapshot::watch_screenshots` (100ms poll on macOS) hides overlays (`setAlphaValue(0.0)`) during active `screencapture`; Linux `linux::screenshot` fades overlays (`set_opacity(0.0)`), sleeps 150ms, captures, and restores `1.0`.

## 2. Animated Sidekick & Agent (`showcase/jarvis/{10-dither.js,12-sidekick.js,agent.js,host.js}`, `core.js`)
- **Dither/LED Character (`12-sidekick.js`, `10-dither.js`):** 4x4 Bayer matrix (`matrix: true`, `pixel: 1.3`, `glow: 0.55`, 5-stop cyan/teal palette), sub-pixel grid snapping (`glideSnap`), FNV-1a dirty-rect signature caching, and 4x bloom compositing.
- **Behavior (`agent.js`):**
  - Materialize / CRT / Drop presence transitions + `morph('default' | 'small' | 'cursor')`.
  - Station/home anchoring (`setStation`), cursor avoidance (`AVOID = 5*R` after `0.45s` hover), card/ink avoidance (`pickSpot` sampling perimeter + 3 concentric rings against `R.inkHit`), and critically-damped spring cursor following (`FOLLOW_W = 90`).
  - Speech, thought, input, and listen bubbles with hysteresis placement; sequential tool-running pill (`tagPlace` + 8-dot spinner); generation-safe auto-hide (`idle = 1.5s`, `summonIdle = 4.5s`).

## 3. Upstream Linux Workaround (Not Adopted)
- Upstream `linux.rs` forces `GDK_BACKEND=x11` on Wayland sessions to use X11 pointer polling, `_NET_ACTIVE_WINDOW`, and GTK `input_shape_combine_region`. AEGIS explicitly rejects `GDK_BACKEND=x11` and implements native Wayland `WlrLayershell` + Quickshell + XDG Desktop Portal equivalents.
