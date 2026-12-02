# 09 — Speech Recognition (`STT`)

- **Audio Capture:** `audio.rs` (`pw-record` + `measure_wav_tail_rms` `120 ms` metering) — `PASS_PHYSICALLY_VERIFIED`.
- **STT Adapter:** `sidecar/speech.mjs` (`transcribeAudio`, `speechStatus`) — `NOT_CONFIGURED` (`speech_provider_not_configured`; `whisper` not installed; local model downloads disabled).
