# 12 — Governance and Security

- **Protected Services:** `aegis.service` (`127.0.0.1:8765`) & `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`) untouched.
- **Controls:** Single FastAPI authority, `0600` `admin.token` & `aegis-companion.sock`, secret rejection in `SecondBrainAdapter`, secret redaction in `portal::redact_secrets`, untrusted screen/MCP data tagging.
