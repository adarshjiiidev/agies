# FRONTEND_API_INTEGRATION — AEGIS 2.4.1 Jarvis UI unification

## Rule
Single authority = existing FastAPI (`apps/api/aegis_api` + additive `apps/api/aegis_rc1_adapter.py`). No new Express backend; no direct provider access from UI; no token/key in browser code, storage, logs, or bundle. Cloud-only AI gateway remains disabled until eligibility/authorization.

## Mapping (component → action → API → authority → policy/audit → response)
| Component/action | Client | Endpoint | FastAPI service | Policy/audit | Response |
|---|---|---|---|---|---|
| Boot readiness | `fetchState` | `GET /api/v1/health` (public) | `system.health` | no private data | `ok:true`; client-side engine state seeded |
| Authenticated snapshot | `fetchState` (gated by `__AEGIS_AUTHENTICATED__`) | `GET /api/aegis/state` | adapter → authority counts only | `require_principal`, no secrets | 401 without session; 200 with session |
| Event stream | gated `EventSource` | `/api/aegis/events/stream` | `events` router | `require_principal` | not opened without session |
| Release manifest | `AegisEngineeringWorkspaces` (gated) | `/api/aegis/release/manifest` | adapter | `require_principal` | honest null state when not authenticated |
| Diagnostics/status | adapter panels | `/api/aegis/diagnostics`, `/ai/policy`, `/ai/providers`, `/ai/usage` | real `app.state` | `require_principal`, redacted; no prompt contents | 200 / 401 |
| Authoritative operations | existing `/api/v1/*` | tasks, agents, missions, memory, projects, learning, approvals, providers, pentagi, simulations, SafeFS | FastAPI routers | capabilities, approval, principal scope, audit | real 200/403; no fake success |
| Incoming-only mutations | incoming panels (e.g. `/api/aegis/os/*`, `/api/aegis/omniswarm/*`, `/api/aegis/overlay`) | denied | adapter deny-by-default | `require_principal` then 403 UNSAFE_ROUTE_DENIED | honestly denied, not aliased |
| Chat / AI | ask bar | no direct provider call | cloud gateway (`apps/api/cloud_ai_gateway.py`) disabled | eligibility + consent + classification | no external call; `not_configured` |

## Changes made this phase
- Replaced unauthenticated boot calls with a **public readiness probe**, gated privileged snapshot/SSE/manifest behind an explicit authenticated flag (`__AEGIS_AUTHENTICATED__`), which AEGIS does not set automatically. Result: **zero unauthenticated 401s in headless route test**; no token in browser.
- Fixed font asset URLs to `/showcase/onboarding/fonts/*.woff2` (404 → 200) and added favicon (`/favicon.ico`, `/aegis-rc1/favicon.ico` → 200).
- Kept client-side domain engines (Omniswarm/Robotics/Forge) for simulation/explanation only; no fake persistence claimed.

## Verification
`audits/releases/2.4.1/screenshots/ui-route-results.json`: **14/14** workspace routes render with active nav, no initializing state, **0 console errors**, 0 failed network requests. FastAPI suite **52 passed**, incoming **20 passed**, tsc + production build pass.

## Remaining
Full per-incoming-panel governed mutation aliasing is not complete; those controls remain denied/disabled rather than pretending success. Real external provider requires eligibility + authorization + secure server-side credential; none configured. No key was pasted into code/config or used.
