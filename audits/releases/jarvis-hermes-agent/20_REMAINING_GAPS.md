# 20 — Remaining Gaps

1. **Docker Terminal Isolation:** Docker daemon is not running (`docker.sock` unavailable); Hermes uses host execution governed by `approvals.mode: smart` and AEGIS MCP/SafeFS wrappers.
2. **Port `8770` Live Process:** `aegis-2.4.0-rc1.service` (`8770`, PID `1098`) is protected and was not restarted, so `/api/v1/hermes/*` routes in `apps/api/aegis_api/routers/hermes_r.py` are verified via `pytest` (`65 passed`), while the live companion sidecar (`aegis-sidecar.mjs`) communicates directly with `127.0.0.1:8642` using `API_SERVER_KEY` from `~/.config/aegis/hermes.env` (`0600`).
3. **Physical Desktop Verification:** Physical UI interaction on the `460x420` compact window and physical `Alt+Space` keypress remain `MANUAL_VERIFICATION_REQUIRED`.
4. **Voice STT/TTS:** PipeWire audio capture works; STT/TTS remain `speech_provider_not_configured`.
