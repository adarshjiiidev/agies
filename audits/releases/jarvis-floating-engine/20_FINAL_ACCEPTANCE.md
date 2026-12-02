# 20 — Final Acceptance Summary

## 1. Overall Status
- **Jarvis Floating Sidekick Engine (Surfaces A–D, Presence State Machine, Control Socket, Native Wayland QML):** `PASS_AUTOMATED_TESTED` + live `--ctl` verified.
- **External Providers (LLM / Vision / STT / TTS):** `NOT_CONFIGURED`.
- **Physical Hotkey & Pointer Click-Through:** `MANUAL_VERIFICATION_REQUIRED`.

## 2. Verification Matrix
- `cargo test`: `33 passed; 0 failed`
- `node --test`: `7 passed; 0 failed`
- `npm test`: `20 passed; 0 failed`
- `pytest`: `61 passed`
- `qmllint` + `quickshell` smoke load: `Configuration Loaded`
- `cargo tauri build` + `aegis-native-os-install.sh --activate` + `systemctl --user restart aegis-native-companion.service`: `active` (PID `101445`), `--ctl summon/dismiss/toggle/hide/status` verified.
- Protected services `8765` (PID `1044`) and `8770` (PID `1043`): untouched & healthy.
