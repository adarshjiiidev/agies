# 19 — Remaining Limitations

1. **Docker Unavailable:** Docker daemon is not running (`docker.sock` missing); mitigated by disabling Hermes `terminal` and `code_execution` toolsets and enforcing `approvals.mode: smart` + AEGIS MCP authorization.
2. **FastAPI `/api/v1/hermes/*` Not Live on `8770`:** Protected `aegis-2.4.0-rc1.service` (`8770`) was not restarted; routes are unit-tested (`pytest` `65 passed`) with an activation plan in `08_FASTAPI_LIVE_ACTIVATION_STATUS.md`.
3. **Speech STT/TTS:** `whisper`/`piper`/`espeak-ng` not installed (`speech_provider_not_configured`).
4. **Physical Desktop Checks:** Physical UI interaction and live Trade Bharat clone approval click require human desktop testing (`MANUAL_VERIFICATION_REQUIRED`).
