# 20 — Remaining Gaps

1. **External AI Providers (`NOT_CONFIGURED`):** No LLM, Vision, STT, or TTS provider key is configured in `.aegis/secrets/` (`LOCAL_INFERENCE_ENABLED=false`, Gemini disabled by eligibility policy, no `whisper`/`espeak-ng`/`piper` installed). The Provider & SecretStore UI and `/api/v1/chat/message` routing are ready for user-configured authorized keys.
2. **Physical Desktop Verification (`MANUAL_VERIFICATION_REQUIRED`):** Physical `Alt+Space`, `Ctrl+Alt+Space` keypress across apps, interactive portal dialog click, and pointer click-through on `HighlightLayer.qml` require human interaction.
3. **Router Capability Policy Hardening (`PARTIAL`):** `providers_r.py` and `memory_r.py` use `require_principal`; fine-grained per-route `Policy.decide()` capability checks in FastAPI routers were left untouched to preserve `8770` without restarting it.
