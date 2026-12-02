# 01 — Live Memory Schema Repair (P0 Resolved)

- **Defect:** `POST /api/v1/memory` on `127.0.0.1:8770` failed with `HTTP 500` (`sqlite3.OperationalError: no such column: mid`) because `.aegis/aegis.db` had a pre-001 `memories_fts(content, content='memories', content_rowid='rowid')` virtual table without `mid`.
- **Backup:** Online SQLite backup (`sqlite3.Connection.backup`) created at `~/.aegis-integration-backups/memory-fts-repair-*/aegis.db.bak` (`1,404,928` bytes, `PRAGMA integrity_check = ok`).
- **Migration:** Added `migrations/004_repair_memories_fts.sql` and executed `scripts/repair-live-memory-fts.py` inside `BEGIN IMMEDIATE` without stopping `8770` or `8765`:
  - `memories` row count preserved (`1` -> `1`).
  - `memories_fts` rebuilt as `fts5(mid, content)` (`fts_rows = 1`, `PRAGMA integrity_check = ok`).
- **Live `8770` Acceptance:** Executed `POST /api/v1/memory` -> `GET /api/v1/memory` -> `POST /api/v1/memory/{id}/review` (`approve`) -> `GET /api/v1/memory/context` (`trusted count: 1`) -> `correct` -> `DELETE /api/v1/memory/{id}` (`200 OK`, cleaned up).
