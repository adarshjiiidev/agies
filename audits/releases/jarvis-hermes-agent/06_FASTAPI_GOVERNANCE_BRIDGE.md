# 06 — FastAPI Governance Bridge

- Implemented in `apps/api/aegis_api/hermes_bridge.py` and `apps/api/aegis_api/routers/hermes_r.py`, mounted at `/api/v1/hermes/*`.
- Enforces `require_principal` on all endpoints (`/capabilities`, `/sessions`, `/runs`, `/runs/{run_id}`, `/runs/{run_id}/events`, `/runs/{run_id}/stop`, `/runs/{run_id}/approval`).
- Validates loopback-only Hermes URL (`127.0.0.1`/`localhost`), strips secret patterns from all outputs (`sanitize_text`), supports `Idempotency-Key` run deduplication, and records redacted audit events.
- Tested in `apps/api/tests/test_hermes_bridge.py` (`4` test cases passing within `65 passed` pytest suite).
