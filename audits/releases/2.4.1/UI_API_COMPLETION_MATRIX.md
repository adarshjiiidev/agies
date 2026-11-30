# UI_API_COMPLETION_MATRIX — AEGIS 2.4.1

Mapping for the incoming app `apps/aegis-2.4.0-rc1/`. **Honest.** NOT every control is wired. 

**Required classification:** `fully-functional-tested` | `read-only` | `mutation-implemented-governed` | `disabled-pending-authorization` | `display-only-placeholder` | `not-implemented`.

## Mapping: UI action → client → endpoint → FastAPI → policy → audit → response
- **Reads (tested):** fetchState `/api/aegis/state`; SSE `/api/aegis/events/stream`; `/api/aegis/health`; `/api/aegis/diagnostics` → adapter→FastAPI `app.state`; `require_principal`; no mutation; no audit-write on read; ok. Incoming client falls back to client-side engine if not authenticated; **no token in browser**.
- **Authoritative ops (NOT aliased on `/api/aegis`; use `/api/v1` directly with auth):** agents `GET /api/v1/agents`, tasks `POST /api/v1/tasks`, `POST /api/v1/tasks/{tid}/cancel`, missions `POST /api/v1/missions` + cancel-task, projects `POST /api/v1/projects`, memory `POST /api/v1/memory` + review + delete, learning `/api/v1/learning*`, providers `PUT /api/v1/providers/{id}` + secret + `local-only`, pentagi `/api/v1/pentagi*`, approvals `POST /api/v1/approvals/{id}/decide`, `POST /api/v1/execute`, `/api/v1/fs/write`, simulations. **`require_principal`+capability+approval+ownership+audit.** 
- **Incoming-only `/api/aegis/*` mutations: `disabled-pending-authorization` / `not-implemented`.** **403 UNSAFE_ROUTE_DENIED.** No fake success: incoming checks `data.ok` before applying (e.g. `handleUpdateOverlay` only `setState` if `ok`; `res.ok` checks). **No decorative buttons added; no mock task execution; no in-memory pretend persistence added by us.** 

## Per-capability status
| capability | incoming UI | endpoint | status |
|---|---|---|---|
| diagnostics/system status | panels | `/api/aegis/diagnostics`,`/system/status`,`/diagnostics/export` | **fully-functional-tested** (auth) |
| local inference status | inference workspace | `/api/aegis/inference/local/status` | **fully-functional-tested; runtime not_configured** |
| read AEGIS state | app | `/api/aegis/state`,`/api/v1/*` reads | **read-only tested** |
| agent discovery/status | Omniswarm panels | `/api/v1/agents`,`/api/aegis/diagnostics` | **read-only**; incoming-only omniswarm mutations **disabled** |
| task create/schedule/cancel | panels | `/api/v1/tasks`,`/api/v1/missions/*` | **authoritative available; NOT full `/api/aegis` alias; not runtime-tested per-panel** |
| project create/manage | panels | `/api/v1/projects*` | **authoritative available; not full alias** |
| learning submit/review | panels | `/api/v1/learning*` | **authoritative available; incoming-only `/api/aegis/learning/*` denied** |
| memory lifecycle | panels | `/api/v1/memory*` | **authoritative available; incoming-only denied** |
| robotics experiment/simulation | Robotics Lab | incoming client-side `SIMULATED_ONLY_NOT_PHYSICAL`; `/api/v1/simulations` | **simulated; not physical; incoming-only `/api/aegis/os/robotics/*` denied** |
| Software Forge proposal/approval | panels | governed pathway + `/api/v1/approvals`; incoming `/api/aegis/os/forge/*` denied | **governed authoritative; incoming alias not added; no model→repo** |
| inference config | panels | `/api/v1/providers*` + `/api/aegis/inference/local/status` | **provider authority; real inference not_configured** |
| provider selection/health | panels | `/api/v1/providers*` | **read-only; not_configured; incoming-only denied** |
| screen explanation | panels | incoming redaction; authoritative provider | **redaction preserved; NOT runtime-tested w/ provider; no sensitive screenshot stored** |
| overlay toggle | incoming app + repo overlay | incoming `/api/aegis/overlay` **denied**; repo overlay independent | **display-only/in-app client; incoming server-overlay POST denied; repo Quickshell overlay separate** |
| emergency-stop / ryoku action / pentagi / secondbrain / agentmoe / etc | panels | incoming-only `/api/aegis/*` **403**; authoritative `/api/v1/pentagi`,`/approvals`,... for those that exist | **disabled-pending-authorization / not-implemented; no fake success** |

## NOT claimed
Full per-incoming-panel mutation aliasing NOT completed; incoming-only unsafe mutations remain denied; **no fake success**; no scope expansion; no token in browser. Authoritative `/api/v1` available for real governed operations. See REMAINING_GAPS.
