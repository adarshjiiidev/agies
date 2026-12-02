# 00 — Executive Status: AEGIS Native OS Completion — Phase II

- **Branch:** `feature/native-os-capability-completion` (from `230d1fe`)
- **Backup:** `~/.aegis-integration-backups/native-phase2-<TS>/agies.bundle` (64 MiB) + `.aegis`
- **Target:** Ryoku Linux · Hyprland · Wayland (`WAYLAND_DISPLAY=wayland-1`) · PipeWire `1.6.11` · Tauri v2

## Subsystem Status

| Subsystem | Status | Evidence |
| --- | --- | --- |
| Persistent User Service (`aegis-native-companion.service`) | **Implemented & Activated** | `enabled`, `active (running)` under `graphical-session.target`, single autostart mechanism, restart verified |
| PipeWire Audio & Push-to-Talk (`audio.rs`) | **Implemented & Runtime-Tested** | `wpctl` device discovery + real `pw-record` (36,170 B WAV) & `pw-play` (exit 0) + cleanup |
| STT / TTS Providers | **Not Configured** | `speech_provider_not_configured` (local inference disabled; Gemini disabled) |
| XDG Portal Screen Capture (`portal.rs`, `portal_screenshot.py`) | **Implemented & Unit-Tested** | `org.freedesktop.portal.Screenshot` DBus verified; interactive portal prompt **Manual verification required** |
| OCR & Secret Redaction (`portal.rs`) | **Implemented & Tested** | `tesseract 5.5.4` detected; `AIza`/`sk-`/`ghp_`/`xoxb-`/JWT/PEM/key-value redaction verified |
| Hyprland Desktop Awareness (`hyprland.rs`) | **Implemented & Runtime-Tested** | Live `hyprctl` window/workspace/monitor snapshots + `.desktop` app discovery |
| Wayland Input Injection (`os.click`, `os.type`) | **Blocked / Not Supported** | Returns `unsupported_on_current_compositor`; `visual_guide` event provided as safe alternative |
| Quickshell Overlay (`apps/overlay/`) | **Manual Verification Required** | Qt6 `qmllint` exits 0; service kept disabled pending physical click-through test |
| Governed MCP Supervisor (`mcp-supervisor.mjs`) | **Implemented & Tested** | Default-off, allowlisted stdio JSON-RPC, deterministic fixture tests pass |
| Protected `127.0.0.1:8765` & RC1 `127.0.0.1:8770` | **Untouched & Healthy** | Verified via `ss -tlnp` and `systemctl --user is-active` |
