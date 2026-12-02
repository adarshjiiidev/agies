# 11 — Keyboard & Hyprland Shortcuts

## 1. Active Hyprland Bindings
- `ALT + space` -> `aegis-desktop --ctl toggle` (existing `user.lua` binding preserved).
- `CTRL + ALT + space` -> `aegis-desktop --ctl ptt-start` / `aegis-desktop --ctl ptt-stop` (hold-to-talk).
- `Ctrl+Alt+Shift+A` -> Tauri global shortcut (`toggle_main`).

## 2. Verification Status
- Control socket commands (`summon`, `dismiss`, `toggle`, `status`) are tested programmatically via `--ctl`.
- Physical `Alt+Space` keypress and physical pointer click-through require human desktop verification (`MANUAL_VERIFICATION_REQUIRED`).
