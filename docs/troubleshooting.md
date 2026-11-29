# Troubleshooting
`aegis doctor`; `GET /api/v1/doctor`; `aegis logs`. States healthy/degraded/unconfigured/unavailable/blocked.
- API not starting: check `.aegis` writable, port free (a pre-existing service may own 8765), `aegis logs`.
- Provider: local-only mode blocks external; check enabled + consent + base_url; no key in browser; `providers/{id}/health`.
- Chat 503 not_configured: no provider configured — truthful, not a bug.
- PentAGI: Docker daemon down → unconfigured/unavailable; never fake start.
- Ryoku: `ryoku plugin validate`; `ryoku wm status`; `systemctl --user`.
- Audit chain broken: do not edit DB; restore from verified backup.
