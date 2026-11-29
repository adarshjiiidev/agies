# Privacy Model

Local-first. **Loopback bind 127.0.0.1. No public listener. No automatic external provider calls. No silent telemetry.** 
- Provider privacy + routing: local-only default; external requires explicit enable + user consent + per-request authorization. 
- Explicit consent for microphone/camera/screenshot/other sensitive capture. 
- Protected secrets; never in browser bundles, DB, logs, audit. Safe log redaction. 
- Memory trust separation; untrusted retrieved content not treated as instruction. 
- PentAGI workers get no host creds/personal data. 
- Backup/restore; export; deletion verified. Audit of sensitive actions.
