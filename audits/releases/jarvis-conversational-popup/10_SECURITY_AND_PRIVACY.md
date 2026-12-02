# 10 — Security and Privacy

- **Protected Services:** `127.0.0.1:8765` (`aegis.service`) and `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`) untouched.
- **Secrets:** `.aegis/secrets/` contains `admin.token` (`0600`) only; no provider keys stored in code, bundles, QML, or logs.
- **Audio & Screen Privacy:** Explicit consent required; `0700`/`0600` temp dirs; immediate cleanup after processing; secret redaction on OCR; untrusted screen/MCP content cannot override governance.
