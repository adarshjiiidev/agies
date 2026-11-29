# API Contracts
Stable `/api/v1`. Pydantic-validated; generated `packages/contracts/openapi.json`. Regenerate: `PYTHONPATH=apps/api python -c ...app.openapi()`.
Auth: Bearer or session cookie + `x-csrf-token`. Loopback. 
Key endpoints: `/health`,`/version`,`/doctor`,`/audit`,`/events`,`/events/stream`, `/auth/*`, `/capabilities`,`/approvals*`,`/execute`, `/fs/*`, `/memory*`, `/providers*`, `/chat/*`, `/tasks*`, `/pentagi/*`, `/system/resources`. Truthful errors `not_configured`/`unavailable`/`blocked`. No fake success.
