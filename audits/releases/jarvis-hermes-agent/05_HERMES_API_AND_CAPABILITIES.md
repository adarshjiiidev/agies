# 05 — Hermes API & Live Capability Discovery

Verified live against `http://127.0.0.1:8642` via `hermes.capabilities`:
- `hermes_running`: `true`, `api_available`: `true`, `version`: `"0.23.6"`
- `model_configured`: `true` (`hermes-agent`), `agent_tools_enabled`: `true`
- **Features advertised:** `run_submission`, `runs_idempotency` (durable, 86400s), `run_events_sse`, `run_stop`, `run_steer`, `run_approval_response`, `tool_progress_events`, `approval_events`, `session_chat_streaming`, `skills_api`, `cors: false`.
- **Enabled Toolsets:** `web`, `browser`, `terminal`, `file`, `code_execution`, `vision`, `image_gen`, `skills`, `todo`, `memory`, `session_search`, `connections`, `delegation`, `cronjob`.
- **Unavailable / Disabled:** `audio_api: false`, `realtime_voice: false`, `stt: enabled=false`, `tts: enabled=false`.
