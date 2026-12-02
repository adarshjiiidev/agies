# 09 — Memory and Context Architecture

- **Single Memory Authority:** The FastAPI backend (`apps/api/aegis_api/` + `apps/api/jarvis_governance.py`) remains the sole authority for L4 T0–T8 memory provenance, SafeFS project roots, `_raw` read-only vault protection, and audit logs.
- **No Duplicate Memory DB:** The Node sidecar (`aegis-sidecar.mjs`) does not maintain a separate SQLite or JSON memory store; `context` calls `GET /api/aegis/jarvis/context` and `aegis.memory.context` calls `GET /api/v1/memory/context` on `127.0.0.1:8770` only when `approved: true`.
- **Verification:** Covered by `apps/api/tests/test_jarvis_governance.py` and `apps/api/tests/test_core.py` (61/61 pytest pass) as well as frontend L4/L5 engine tests (`src/core/aegisEngine.test.ts`, 20/20 pass).
