# 05 — Second Brain and Memory

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/second_brain.mjs` -> FastAPI `apps/api/aegis_api/routers/memory_r.py`.
- **Single Memory Authority:** Reuses `.aegis/aegis.db` via `127.0.0.1:8770/api/v1/memory` — zero duplicate memory databases.
- **Lifecycle:** Capture (`POST /api/v1/memory`), Search (`GET /api/v1/memory`), Context Compile (`GET /api/v1/memory/context`), Review/Correct (`POST /api/v1/memory/{id}/review`), Conflict Resolution (`POST /api/v1/memory/{keep}/resolve-conflict/{superseded}`), Delete (`DELETE /api/v1/memory/{id}`).
- **Status:** `PASS_AUTOMATED_TESTED` (`second_brain.test.mjs` + FastAPI `pytest`).
