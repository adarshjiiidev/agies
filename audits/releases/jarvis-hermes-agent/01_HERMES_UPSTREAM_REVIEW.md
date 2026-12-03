# 01 — Hermes Upstream Review (`NousResearch/hermes-agent`)

- **Pinned Release:** `v0.23.6` (`Hermes Agent v0.23.6`, `2026-9.24`, commit `a6d60eda2aa6`).
- **Location:** `/home/adarshjii/Projects/hermes-agent` (MIT license, Python `3.14.10`, `uv.lock` with 338 pinned packages).
- **Gateway & API Server:** `hermes gateway run` exposes `API_SERVER_ENABLED=true`, `API_SERVER_HOST=127.0.0.1`, `API_SERVER_PORT=8642`, Bearer `API_SERVER_KEY` authentication, durable `/v1/runs` with `Idempotency-Key`, SSE `/v1/runs/{run_id}/events`, `/v1/runs/{run_id}/approval`, `/v1/runs/{run_id}/stop`, `/v1/capabilities`, `/v1/models`, `/v1/toolsets`, `/v1/skills`, and `/api/sessions/*`.
- **Security Model:** Supports `approvals.mode: smart`, `mcp_servers` stdio registration, and `cors: false` by default.
