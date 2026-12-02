# 00 — Actual Baseline (Verified 2026-12-02)

- **Branch:** `feature/on-screen-ai-visual-intelligence` @ `0fd17552` -> branched to `feature/on-screen-ai-final`
- **Backup:** `~/.aegis-integration-backups/on-screen-ai-final-*/agies.bundle` + `~/.config/hypr` backup
- **Active Services:**
  - `aegis.service` (`127.0.0.1:8765`, PID 1044): `active` (untouched)
  - `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID 1043): `active` (untouched)
  - `aegis-native-companion.service`: `active`
- **Hyprland Configuration:** Uses Ryoku Lua (`~/.config/hypr/hyprland.lua` -> `optional("user")` -> `~/.config/hypr/user.lua`). `hyprctl binds -j` reports 192 binds; `ALT + space` is **unoccupied** (only `SUPER + Space` exists).

## Capability Matrix

| Capability | Classification | Notes |
| --- | --- | --- |
| FastAPI authority (`8765`, `8770`) | `RUNNING`, `AUTOMATED_TESTED` | 61/61 pytest pass |
| Tauri native host (`main.rs`, `sidecar.rs`) | `IMPLEMENTED`, `BUILT`, `INSTALLED`, `RUNNING` | Lacks `--ctl` Unix domain socket for instant `ALT+SPACE` toggle |
| `ALT+SPACE` global companion toggle | `NOT_CONFIGURED` | Needs Hyprland `user.lua` binding + Unix socket single-instance toggle |
| Floating compact companion (`?surface=compact`) | `IMPLEMENTED`, `BUILT` | Needs `always_on_top(true)`, `CloseRequested` hide-to-tray, Hyprland float+pin rule, Escape-to-hide |
| Screen capture + OCR + grounding (`screen_intel.rs`, `portal.rs`) | `IMPLEMENTED`, `BUILT`, `AUTOMATED_TESTED` | 28 Rust tests pass; live `eDP-1` OCR (`383` tokens) verified |
| Quickshell highlight layer (`HighlightLayer.qml`) | `IMPLEMENTED`, `AUTOMATED_TESTED` | Mapped in `hyprctl layers -j`; physical click-through `MANUAL_VERIFICATION_REQUIRED` |
| Semantic vision provider (`cloud_ai_gateway.py`) | `NOT_CONFIGURED` | Gemini disabled by eligibility policy; `LOCAL_INFERENCE_ENABLED=false` |
