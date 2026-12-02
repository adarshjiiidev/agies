# 17 — Live Desktop Acceptance

## 1. Live Wayland Layer & Control Socket Verification
- Started Quickshell (`apps/overlay/src/AegisOverlay.qml`) and ran `--ctl summon` against installed `aegis-native-companion.service` (PID `117034`).
- `hyprctl layers -j` confirmed `"namespace": "aegis-live-layer"` mapped on Hyprland (`pid: 117204`).
- Verified live state transitions:
  - `--ctl summon` -> `presence: "summoned"`
  - `--ctl screen-select` -> `presence: "screen_selecting"`
  - `--ctl screen-cancel` -> `action: "screen_selection_cancelled"`
  - `--ctl dismiss` -> `presence: "hidden"`
  - `--ctl status` -> `pid: 117034`, `cursor_x: 1044.0`, `cursor_y: 715.0`, `fullscreen_app_active: false`.
- Protected services `aegis.service` (PID `1044`) and `aegis-2.4.0-rc1.service` (PID `1043`) remained untouched and healthy.

## 2. Manual Physical Verification Required
- Physical human pointer click-through over `aegis-live-layer` above browser/terminal/editor windows, physical freehand mouse loop drawing in `screen-select` mode, and physical `Alt+Space` / `Ctrl+Alt+Space` keypresses remain `manually_verified` / `MANUAL_VERIFICATION_REQUIRED` by the desktop user.
