# 04 — Voice Integration

- **Audio Capture & Playback (`audio.rs`):** PipeWire `pw-record`, `pw-play`, `measure_wav_tail_rms` (`120 ms`), `--ctl ptt-start` / `ptt-stop` / `interrupt`, Hyprland `Ctrl+Alt+Space` hold-to-talk (`modmask: 12, release: false/true`).
- **STT / TTS (`sidecar/speech.mjs`):** `NOT_CONFIGURED` (`speech_provider_not_configured`; `whisper`, `espeak-ng`, `spd-say`, `piper` not installed; local model downloads disabled).
