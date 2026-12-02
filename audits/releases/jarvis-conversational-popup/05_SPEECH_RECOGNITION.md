# 05 — Speech Recognition (`STT`)

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/speech.mjs` (`speechStatus`, `transcribeAudio`)
- **Status:** **Provider Not Configured (`NOT_CONFIGURED`)** — `stt_available: false`, `stt_status: "speech_provider_not_configured"`, `local_models_disabled: true`.
- **Behavior:** Detects empty/silent WAVs (`empty_audio` when `bytes <= 44`) and otherwise returns `speech_provider_not_configured` without fabricating transcripts.
- **Tests:** Verified in `conversation.test.mjs`.
