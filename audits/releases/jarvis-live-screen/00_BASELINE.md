# 00 — Baseline Report (`jarvis-live-screen`)

## 1. Repository & Branch State
- **Repository:** `/home/adarshjii/Projects/agies` (`https://github.com/adarshjiiidev/agies`)
- **Starting commit:** `764e1ddfa28467c5e5304d01ec58f6bff3ea856e` (`feature/jarvis-floating-engine`)
- **New implementation branch:** `feature/jarvis-live-screen-engine`
- **Upstream Jarvis reference:** `/home/adarshjii/Projects/jarvis-upstream` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`, `main`, AGPL-3.0-only)
- **Backup created:** `/home/adarshjii/.aegis-integration-backups/live-screen-engine-*/{agies.bundle,aegis.db.bak}`

## 2. Active Processes & Protected Services
- **Protected `aegis.service` (port `8765`):** `active`, `MainPID=1044` (untouched).
- **Protected `aegis-2.4.0-rc1.service` (port `8770`):** `active`, `MainPID=1043` (`uvicorn aegis_rc1_adapter:app`, untouched).
- **Native companion `aegis-native-companion.service`:** `active`, `MainPID=107849` (`aegis-desktop` + `aegis-sidecar.mjs` PID `107885`).
- **Quickshell / Overlay:** `Quickshell 0.3.2` installed; no `aegis-overlay` Quickshell process running at baseline (`ryoku-widgets` PID `3158` is the desktop shell).

## 3. Desktop & Portal Baseline
- **Compositor:** Hyprland (Wayland), monitor `eDP-1` (`1920x1080@60.00Hz`, origin `0,0`, scale `1`, reserved `[0, 35, 0, 0]`).
- **Portals (`org.freedesktop.portal.Desktop`):** `Screenshot` (v2), `ScreenCast` (v6, `AvailableSourceTypes=7`, `AvailableCursorModes=3`), `InputCapture` (v1, `SupportedCapabilities=3`), `GlobalShortcuts` (v1). `RemoteDesktop` is not exposed.
- **Tools:** `tesseract`, `grim`, `slurp`, `wl-copy`, `pw-record`, `wpctl`, `hyprctl cursorpos -j`.

## 4. Baseline Limitations Identified
1. `SidekickPresence.qml` and `HighlightLayer.qml` were separate `PanelWindow`s rather than one unified full-screen live stage per monitor.
2. `SidekickPresence.qml` was a static top-right pill rather than an animated dither character with bubbles, cursor/card avoidance, and motion.
3. `focused_monitor_geometry()` resolved only a single focused monitor instead of full multi-monitor geometry.
4. Interactive freehand closed-loop screen selection & capture was not yet implemented on Wayland.
