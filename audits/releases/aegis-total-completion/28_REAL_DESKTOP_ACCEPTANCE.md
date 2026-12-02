# 28 — Real Desktop Acceptance

- **Companion `--ctl status`:** `{"compact_visible":false,"main_visible":true,"ok":true,"pid":55006,"recording":false}`
- **Live FastAPI `8770` GET Endpoints:** `/api/v1/health` (`200`), `/api/v1/memory` (`200`), `/api/v1/projects` (`200`), `/api/v1/agents` (`200`, 120 agents).
- **Live FastAPI `8770` `POST /api/v1/memory` Finding:** Returned `HTTP 500` (`sqlite3.OperationalError: no such column: mid` in `memories_fts` on the pre-existing `.aegis/aegis.db`; fresh DBs in `pytest` pass). Untouched per rule preserving `8770` and `.aegis/aegis.db`.
- **Manual Physical Items (`MANUAL_VERIFICATION_REQUIRED`):** Physical `ALT+SPACE`, `CTRL+ALT+SPACE` keypress, interactive portal dialog, and pointer click-through.
