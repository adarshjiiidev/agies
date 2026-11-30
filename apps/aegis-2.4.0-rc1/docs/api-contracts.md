# AEGIS API Contracts (`docs/api-contracts.md`)

Canonical reference: see `docs/unification/API_CONTRACT_CATALOG.md` and `audits/jarvis-api-dependency-map.md`.

All frontend-to-backend traffic uses typed JSON contracts over loopback `/api/aegis/*`:
- `GET /api/aegis/state` — Full unified state (AEGIS L1–L6 + Jarvis Control Panel state + PentAGI Security Lab + Ryoku Desktop).
- `POST /api/aegis/chat` — L3 privacy-routed assistant turn with memory extraction and SHA-256 audit logging.
- `POST /api/aegis/jarvis/action` — Complete handler for all 11 Jarvis Control Panel pages (`home`, `memory`, `abilities`, `model`, `appearance`, `speaking`, `listening`, `shortcuts`, `general`, `secondbrain`, `whatsnew`).
- `POST /api/aegis/missions` — L6 Four-C Planner mission creation and task decomposition.
- `POST /api/aegis/capabilities/invoke` — L5 deny-by-default capability pipeline (`fs.*`, `desktop.*`, `pentagi.*`).
- `POST /api/aegis/approvals/:id/decide` — Single-use expiring L5 operator approval decision (`APPROVED` / `DENIED`).
- `POST /api/aegis/pentagi/engagements` — Scoped PentAGI engagement creation with `DOCKER_INSIDE=false` verification.
- `POST /api/aegis/audit/verify` — Cryptographic SHA-256 audit chain integrity verification.
