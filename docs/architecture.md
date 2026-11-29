# AEGIS Architecture

One unified local-first platform. **AEGIS Core = central executive authority.** Jarvis = primary UI. PentAGI = isolated subsystem. Ryoku = desktop host. Clean monorepo; not three apps; not a blind merge.

## Layout
```
apps/api        FastAPI AEGIS API + serves apps/desktop UI  (loopback 127.0.0.1)
apps/desktop    complete vendored Jarvis UI (AGPL) + AEGIS additions; apps/desktop/PROVENANCE.md
apps/cli        `aegis` CLI (start/stop/restart/status/doctor/logs/update/backup/restore)
packages/contracts  aegis-contracts pydantic + generated openapi.json
migrations      ordered SQL migrations (001_init.sql)
integrations/ryoku  Quickshell plugin + ownership matrix
integrations/pentagi (adapter in apps/api/aegis_api/pentagi.py)
packaging       desktop entry, icon, systemd user unit, aegis wrapper
sources/        protected read-only upstream checkouts + `aegis-protected-baseline`
```
(See proposed full tree in repo `architecture/`.)

## Ownership (one source of truth)
| Concern | Owner |
|---|---|
| App identity/config, auth/permissions, missions/tasks/approvals, planning/policy, capability registry, memory+provenance, project context, provider policy, audit, events, integration health, privacy, diagnostics | **AEGIS Core** |
| UI | Jarvis-derived (apps/desktop); AEGIS API contracts; local UI state only |
| PentAGI runtime + own knowledge/flow store + workers | PentAGI (separate); AEGIS owns approval/scope/budgets/lifecycle + reads artifacts |
| Desktop shell/compositor/state/plugins | Ryoku; AEGIS via supported plugin + `ryoku wm` |
| Provider credentials | protected local secret store (0600); server-side only |
| Rashin/Prowl | optional; preserved; never auto-disabled |

## Layering
L1 contracts → L2 db/secrets → L3 policy/providers → memory/tasks → routers → UI. External agents/plugins/subprocesses/providers **cannot bypass** `Policy.authorize_execution`. Deny-by-default; registered capabilities only.
