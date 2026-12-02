# 01 — Audio and PipeWire Integration

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/audio.rs`
- **Tauri IPC Commands:** `audio_status`, `audio_start_capture`, `audio_stop_capture`, `audio_cleanup_capture`, `audio_start_playback`, `audio_stop_playback`

## Environment Verified (2026-12-02)
- `pipewire.service` (`1.6.11`, active), `wireplumber.service` (active)
- Tools: `/usr/bin/wpctl`, `/usr/bin/pw-cli`, `/usr/bin/pw-record`, `/usr/bin/pw-play`
- Discovered devices via `wpctl status`:
  - Default Sink: `58. Built-in Audio Analog Stereo [vol: 0.67]`
  - Default Source: `59. Built-in Audio Analog Stereo [vol: 0.10]`

## Capabilities & Privacy Controls
- **Device discovery (`parse_wpctl_status`, `audio_environment`):** Enumerates sinks, sources, default devices, and volumes without shell invocation.
- **Push-to-talk capture (`start_capture`, `stop_capture`):** Requires `consent == true`; enforces single active recording session (`already_recording`), max duration bounded to `1..=60s`, writes 16 kHz mono s16 WAV to `0700` `/tmp/opencode/aegis-audio/ptt-<ts>.wav`, emits `listening_started` / `listening_stopped` events, and detects empty/silent WAVs (`<= 44` bytes).
- **Live Audio Test Result:** Executed `pw-record` for 1.2 s -> produced `36170` bytes WAV; played back via `pw-play` (exit 0); cleaned up temp file.
- **STT / TTS Policy:** `stt_provider_status` and `tts_provider_status` report `speech_provider_not_configured` (local inference disabled; no Parakeet/Whisper download; no fabricated transcripts).
- **Status:** **Implemented and runtime-tested** (PipeWire capture/playback + unit tests); STT/TTS cloud adapter **Not configured**.
