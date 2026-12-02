# 22 — Governance and Security

- **Single Authority:** FastAPI (`127.0.0.1:8770`), `127.0.0.1:8765` untouched.
- **Controls:** `SAFE/ASK/BLOCK`, `0600` `admin.token` & `aegis-companion.sock`, secret rejection in `SecondBrainAdapter`, secret redaction in `portal::redact_secrets`, no shell execution, no wildcard listeners.
- **Status:** `PASS_PHYSICALLY_VERIFIED` (ports, socket permissions, zero TCP listeners) & `PASS_AUTOMATED_TESTED`.
