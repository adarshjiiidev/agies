# Developer Guide
FastAPI `aegis_api`; `create_app()`. Contracts `aegis_contracts`. DB sqlite + ordered migrations. Add capability via `Policy.register_capability`; mutating needs approval + scope; audit `record`; no raw shell; `SafeFS`. Provider = implement OpenAI-compatible or add adapter; keep secrets in `SecretStore`. PentAGI adapter separate. Ryoku plugin small. 
Tests: `PYTHONPATH=apps/api .venv/bin/pytest apps/api/tests`. Type-check: `mypy`. Build: pip install. OpenAPI regen. 
Sources in `sources/` read-only; `aegis-protected-baseline`.
