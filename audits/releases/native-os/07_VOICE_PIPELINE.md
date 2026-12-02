# 07 — Voice Pipeline Status

- **Policy:** `LOCAL_INFERENCE_ENABLED=false`, `AUTO_DOWNLOAD_MODELS=false`, `LOCAL_MODEL_FALLBACK=false`.
- **Current State:**
  - No local Parakeet or Whisper STT models are installed or downloaded.
  - No cloud TTS/STT provider is configured (`provider_not_configured: true`).
  - Voice controls in the compact companion and Jarvis shell do not claim active STT/TTS when no provider is configured.
  - No background or continuous microphone capture is active.
- **Remaining Gap:** Native PipeWire/CPAL push-to-talk audio capture, device enumeration/disconnect recovery, and cloud STT/TTS adapter wiring through `apps/api/cloud_ai_gateway.py` remain to be implemented when an eligible provider is configured.
