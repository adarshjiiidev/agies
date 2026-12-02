# 00 — Baseline (`feature/jarvis-conversational-popup`)

- **Branch:** `feature/on-screen-ai-final` @ `e93372c1` -> branched to `feature/jarvis-conversational-popup`
- **Backup:** `~/.aegis-integration-backups/jarvis-popup-*/agies.bundle` + `~/.config/hypr`
- **Services:** `aegis.service` (`127.0.0.1:8765`, PID 1044), `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID 1043), `aegis-native-companion.service` (`active`).
- **Secrets Dir:** `.aegis/secrets/` contains `admin.token` only; no STT, TTS, or Vision provider key is configured.
- **Hyprland Space Binds:** `SUPER + Space` and `ALT + space` (`aegis-native-companion --ctl toggle`); `CTRL + ALT + space` is **free** for hold-to-talk.
