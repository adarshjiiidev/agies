# 16 — Files and Code

- **Authority:** FastAPI `SafeFS` + project indexing (`apps/api/aegis_api/` + `apps/aegis-2.4.0-rc1/src/core/aegisEngine.test.ts`).
- **Protections:** Excludes `.aegis/secrets/`, `.env`, private keys, SSH/GPG/cloud credentials; raw sources read-only.
- **Status:** `PASS_AUTOMATED_TESTED` (FastAPI `pytest` + frontend `npm test`).
