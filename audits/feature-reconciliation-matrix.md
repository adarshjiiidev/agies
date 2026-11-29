# Feature Reconciliation Matrix

Every meaningful feature discovered in each source, classified. Decision ∈ Adopt / Rebuild / Wrap / Bridge / Preserve separately / Defer / Reject. No feature silently dropped. Source commits in `audits/repository-intake.md`. Verification = tests/build inspection.

Legend columns: Source · Original feature · Implementation in new product · API/interface · Data owner · Security boundary · Decision · State · Verification.

## AEGIS foundation (`sources/aegis`)
| Source | Original feature | Implementation | API | Data owner | Security | Decision | State | Verification |
|---|---|---|---|---|---|---|---|---|
| Aegis | L1 core runtime/DI/health/supervisor | aegis_api main + db + doctor | /api/v1/* | AEGIS SQLite | loopback+auth | Rebuild | done | tests |
| Aegis | L2 foundation (config/secrets) | SecretStore + config table | providers | AEGIS | 0600; never to browser | Rebuild | done | test_admin_token_file_protected, secret test |
| Aegis | L3 provider abstraction/routing/privacy (adapters) | providers.py | /api/v1/providers | AEGIS | local-only default; consent; no fake | Rebuild | done | provider tests |
| Aegis | L4 memory T0–T8, provenance, search, conflict, deletion | memory.py (single authority) | /api/v1/memory | AEGIS | trusted vs untrusted; review; no agent mutation | Rebuild | partial: T0-T3 equivalents; T4-T8 collapsed to kinds; upstream itself notes T4-T8 not fully backed | memory tests |
| Aegis | Project graph + code indexing | — | — | AEGIS | — | Defer | NOT_CONFIGURED: not rebuilt in this environment; upstream module `l4_memory/graph.py`,`l5_*`; documented | inspect source |
| Aegis | L5 execution / lifecycle / approvals / sandbox | policy.py + tasks + filesafe | /api/v1/execute,/approvals,/fs | AEGIS | deny-by-default; single-use; expiry; scope; descriptor-relative; no shell | Rebuild | done | policy/fs tests |
| Aegis | L6 planning / planner lifecycle | tasks + plan field | /api/v1/tasks | AEGIS | approval-gated | Rebuild | partial: plan persistence; no autonomous executor | tests |
| Aegis | Audit/event log + integrity + checkpoints | audit.py hash chain + events | /api/v1/audit,/events,SSE | AEGIS | append-only; no update/delete API; redaction | Rebuild (Rust crate concept adopted) | done | tamper test |
| Aegis | Skills/connectors/tools/workers | capability registry | /api/v1/capabilities | AEGIS | deny-by-default | Rebuild | partial: registry; external connectors Defer | tests |
| Aegis | React control center UI | apps/desktop (Jarvis-first) | — | — | — | Reject | redundant; Jarvis is primary UI | route tests |
| Aegis | Backup/restore/diagnostics/signing/release gates | CLI backup/restore + doctor | aegis CLI | AEGIS | verified copy; rollback kept; safe extract | Rebuild | done | test_cli_backup_restore_roundtrip; ryoku doctor |
| Aegis | Rust accelerator crates (audit_chain/crypto/graph_core/search_core) | Python equivalents | — | — | — | Defer | documented; not required; sources preserved | inspect |
| Aegis | agentmoe multi-agent | — | — | — | — | Reject | redundant second brain; one AEGIS authority | baseline noted |
| Aegis | No web API (actual fork) | added FastAPI | /api/v1 | AEGIS | auth+CSRF | Rebuild | done | tests |
| Aegis | Proprietary no-license | documented | — | — | — | Preserve separately | source untouched | — |

## Jarvis UI (`sources/jarvis`, AGPL-3.0)
| Source | Original feature | Implementation | API | Data owner | Security | Decision | State | Verification |
|---|---|---|---|---|---|---|---|---|
| Jarvis | Complete UI: all pages/routes/components/themes/assets | apps/desktop/ui verbatim + additive | served by API | UI local + AEGIS | no removal; no fake live | Adopt | done | test_ui_routes, inventory |
| Jarvis | Panel: Home/Memory/Abilities/Model/Appearance/Speaking/Listening/Shortcuts/General/Second brain/What's new | preserved; live AEGIS via /aegis.html + bridge | AEGIS /api/v1 | AEGIS | no secrets in browser | Adopt + Bridge | preserved; panel standalone uses own labeled sample preview; live AEGIS page added | inventory; served |
| Jarvis | Onboarding | preserved | — | — | — | Adopt | done | served |
| Jarvis | Desktop overlay (Sidekick) | preserved | Tauri/Ryoku host bridge (no-op standalone) | local | no compositor grant to model | Adopt | done | served |
| Jarvis | Slides deck | preserved | — | — | — | Adopt | done | served |
| Jarvis | Voice/Speaking/Listening/mic/screenshots | preserved UI; capability truthful | AEGIS providers; explicit consent | AEGIS | explicit consent; not auto-enabled | Wrap | NOT_CONFIGURED without provider | preserved; truthful |
| Jarvis | Providers (anthropic/openai/gemini/moonshot/local/Ollama/LM Studio/xAI/GLM/MiniMax/Xiaomi/DeepSeek/Sakana/OpenRouter/HF/fish) | provider registry; local+remote+gateway | /api/v1/providers | AEGIS secret store | keys server-side; local-only default; consent | Rebuild | registry; only OpenAI-compatible local/remote/gateway calls; others NOT_CONFIGURED unless supplied | provider tests |
| Jarvis | Skills + remote skill fetch | capability registry | /api/v1/capabilities | AEGIS | remote fetch user-initiated + policy | Wrap/Defer | registry; remote MCP Defer | inspect |
| Jarvis | Second Brain | AEGIS memory + project | /api/v1/memory | AEGIS | trusted/untrusted | Rebuild | memory; project intel Defer | tests |
| Jarvis | Tauri native shell + sidecar | apps/desktop preserved; Ryoku integration adds native | — | Ryoku | no raw IPC to model | Wrap | preserved; Ryoku plugin added | ryoku validate |
| Jarvis | Static server + safe path resolution + /api/health | FastAPI StaticFiles + own resolver | /api/v1/health | — | traversal blocked | Adopt | done | test_static_traversal_blocked |
| Jarvis | server-side provider key proxy | AEGIS secret store + server-side calls | /api/v1/providers/{id}/secret | AEGIS | never to browser | Rebuild | done | secret test |
| Jarvis | Jarvis license AGPL-3.0 + notices | preserved + documented combined-work obligation | — | — | — | Preserve | apps/desktop/PROVENANCE.md | — |

## PentAGI (`sources/pentagi`, MIT+EULA; fork==upstream@cffed94)
| Source | Original feature | Implementation | API | Data owner | Security | Decision | State | Verification |
|---|---|---|---|---|---|---|---|---|
| PentAGI | Full pentest agent runtime | keep separate; adapter | /api/v1/pentagi/* | PentAGI | isolated; no raw docker; scope | Preserve separately + Bridge | BLOCKED runtime (no Docker daemon); adapter done | tests; pentagi-security-review |
| PentAGI | React screens (flows/knowledges/resources/settings/templates/dashboard) | preserved subsystem; AEGIS Security Lab + bridge | AEGIS /pentagi + PentAGI own | PentAGI | authenticated | Preserve separately | docs; not embedded offline | — |
| PentAGI | REST + GraphQL | typed adapter (REST); GraphQL preserved in PentAGI | /api/v1/pentagi | PentAGI | auth boundary | Bridge | adapter health; full proxy Defer | tests |
| PentAGI | PostgreSQL+pgvector+graphiti store | separate; never merged | — | PentAGI | no direct DB share | Preserve separately | docs | — |
| PentAGI | Flows/tasks/agents/tool-calls/terminal/screenshots/resources/logs/exports/controls | engagement lifecycle + evidence contracts | /api/v1/pentagi | PentAGI + AEGIS audit | scope/approval | Bridge | contracts; live proxy Defer | tests |
| PentAGI | Docker workers + DOCKER_INSIDE | hardened: DOCKER_INSIDE=false; no host socket; isolated worker; limits; cleanup | worker-config | PentAGI worker | release-blocking mitigated | Rebuild | generated safe config; **runtime isolation test BLOCKED (no docker daemon)** | test_pentagi_not_configured_truthful |
| PentAGI | MIT + EULA | preserved + documented | — | — | — | Preserve | sources untouched | — |

## Ryoku (`sources/ryoku-reference`, installed v1.1.0)
| Source | Original feature | Implementation | API | Data owner | Security | Decision | State | Verification |
|---|---|---|---|---|---|---|---|---|
| Ryoku | Desktop shell/compositor/plugin lifecycle | don't rewrite OS; supported plugin | ryoku plugin | Ryoku | no protected file writes | Wrap | plugin scaffold; `ryoku plugin validate` 0/0 | validated |
| Ryoku | Quickshell bar plugin | integrations/ryoku/plugin (small; read-only health; open AEGIS) | /api/v1/health | Ryoku+AEGIS | no raw hyprctl; no secrets; loopback | Wrap | validated | `ryoku plugin validate` |
| Ryoku | Hyprland IPC | clean adapter boundary; allowlisted; short-lived | ryoku wm | Ryoku | no raw IPC to model; separate perms | Wrap/Defer | boundary documented; not exposing to model | inspect |
| Ryoku | Service manager (systemd/not-assume) | CLI detects; systemd user unit provided; not auto-enabled | aegis CLI | AEGIS service | no duplicate daemon; no boot-enable | Rebuild | start/stop/restart/status; systemd unit | CLI verified |
| Ryoku | Rashin (optional agent OS) | preserve; optional adapter; never auto-disable | — | Ryoku/Rashin | — | Preserve separately + optional | OWNERSHIP.md | inspect |
| Ryoku | Prowl (gateway+code index+skills) | optional provider/gateway adapter behind AEGIS policy; no duplicate; never auto-disable | /api/v1/providers kind=gateway | Ryoku/Prowl | no secrets to browser | optional compatibility | OWNERSHIP.md | inspect |
| Ryoku | Theme sync / notifications / tray / launcher | desktop entry + plugin Theme + status; notifications via Ryoku where supported | — | Ryoku | — | Wrap | launcher+icon+plugin; notifications Defer | desktop file |
| Ryoku | Clipboard | only where needed + authorized | — | Ryoku | separately permissioned | Defer | not enabled | — |

## Temp second brain (`sources/temp-second-brain`, additional reference)
| Source | Original feature | Implementation | API | Data owner | Security | Decision | State | Verification |
|---|---|---|---|---|---|---|---|---|
| temp-second-brain | Second-brain memory/knowledge concepts | AEGIS memory (one authority) | /api/v1/memory | AEGIS | trusted/untrusted | Rebuild | inspected; not a second store | source |

## Cross-cutting engineering
- One AEGIS core; one memory; one provider authority; one audit; one event model; Jarvis UI primary; PentAGI separate; Ryoku native. No duplicate brains/daemons.
- No arbitrary shell from model output; no raw terminal/Docker/FS/compositor; no hardcoded secrets; no hidden network; no swallowed errors; truthful NOT_CONFIGURED/UNAVAILABLE/BLOCKED.
