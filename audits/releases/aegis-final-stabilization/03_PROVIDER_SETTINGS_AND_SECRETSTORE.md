# 03 — Provider Settings & SecretStore Integration

- **Sources:** `apps/api/aegis_api/routers/providers_r.py`, `providers.py`, `secrets.py`, `apps/aegis-2.4.0-rc1/src/App.tsx`, `sidecar/second_brain.mjs`, `aegis-sidecar.mjs`
- **Popup Settings UI (`App.tsx`):**
  - Lists real providers from `GET /api/v1/providers` (`providers.list`).
  - Submits provider metadata via `PUT /api/v1/providers/{id}` (`providers.upsert`) with explicit `external_consent` checkbox.
  - Submits API key via masked `<input type="password">` to `POST /api/v1/providers/{id}/secret` (`providers.set_secret`), clearing `provSecret` from React state immediately after submission (never written to `localStorage`, logs, or git).
  - Supports live `Test` via `GET /api/v1/providers/{id}/health` (`providers.health`).
- **Policy:** `local_only=true` by default; Gemini remains disabled under `AEGIS_GEMINI_ELIGIBILITY_VERIFIED`; no local model downloads.
