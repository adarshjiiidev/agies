# 06 — Spoken Responses (`TTS`)

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/speech.mjs` (`synthesizeSpeech`) + `audio.rs` (`start_playback`, `stop_playback`)
- **Status:** **Provider Not Configured (`NOT_CONFIGURED`)** — `tts_available: false`, `tts_status: "speech_provider_not_configured"`.
- **Behavior:** PipeWire `pw-play` playback and immediate `Stop`/`interrupt` cancellation are implemented and tested; no fake audio is synthesized when no TTS provider is configured.
