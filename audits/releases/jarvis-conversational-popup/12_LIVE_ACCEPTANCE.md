# 12 — Live Acceptance Tests

Executed on **2026-12-02** against installed `aegis-native-companion.service` (PID `46914`):

- **Toggle Show/Hide (`--ctl toggle`):** `shown:compact` -> `hidden:compact`, 1 `aegis-desktop` process, 1 `aegis-sidecar.mjs` process.
- **Hold-to-Talk PipeWire Capture (`--ctl ptt-start` / `ptt-stop`):** Recorded `35,488` bytes (`1,283 ms`, `empty: false`) via PipeWire, returned `stt_status: "speech_provider_not_configured"`, cleaned up temp WAV.
- **Interrupt (`--ctl interrupt`):** Returned `{"action":"interrupted","ok":true}`.
- **Hyprland Bindings (`hyprctl binds -j`):** Verified `ALT + space` (`modmask: 8`) and `CTRL + ALT + space` key-down/key-release (`modmask: 12, release: false/true`).
- **Protected Services (`ss -tlnp`):** `127.0.0.1:8765` and `127.0.0.1:8770` untouched.
- **Manual / Unconfigured Items:** Physical keyboard press across apps (`MANUAL_VERIFICATION_REQUIRED`), STT/TTS/LLM/Vision (`NOT_CONFIGURED`).
