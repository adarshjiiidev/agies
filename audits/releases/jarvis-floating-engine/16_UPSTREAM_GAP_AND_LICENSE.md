# 16 — Upstream Gap & License Compliance

## 1. Upstream Reference
- Source studied: `/home/adarshjii/Projects/jarvis-upstream` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`, AGPL-3.0-only).
- No verbatim upstream files were copied; AEGIS uses clean-room native Wayland/Quickshell/Tauri implementations (`presence.rs`, `SidekickPresence.qml`, `HighlightLayer.qml`, `main.rs`).

## 2. Honest Capability Status
- **Presence & Surfaces A–D:** `PASS_AUTOMATED_TESTED` + live `--ctl` verification pending build completion.
- **External LLM / Vision / STT / TTS:** `NOT_CONFIGURED` (`LOCAL_INFERENCE_ENABLED=false`, no cloud keys configured).
- **Physical Hotkey & Pointer Click-Through:** `MANUAL_VERIFICATION_REQUIRED`.
