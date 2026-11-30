# API_CAPABILITY_MATRIX — AEGIS 2.4.1

Single authority: existing FastAPI `apps/api/aegis_api` on **127.0.0.1:8770**. Adapter `apps/api/aegis_rc1_adapter.py`. `require_principal` + capability/policy + approval + audit. Unauthenticated→401; unsafe incoming-only→403; unknown→404. No bypass. **8765 untouched.**

## Phase 1 implementation matrix (re-tested; not assumed)
| Capability | Existing implementation | Missing integration | Required tests | Status |
|---|---|---|---|---|
| Identity and auth | FastAPI `auth` + `deps.require_principal`, `/api/v1/auth/*`, Bearer + HttpOnly `aegis_session` + CSRF, admin.token 0600, principal + audit | — | `test_api_requires_auth`, `test_bearer_auth_works`, `test_login_sets_cookie_and_csrf`, `test_admin_token_file_protected`, `test_untrusted_separated` | **tested** (52 passed) |
| Memory | `memory.MemoryStore` `/api/v1/memory*`, governed review, T0-T8, no independent store | — | `test_memory_lifecycle`, `test_memory_correction_and_export`, untrusted separated; `/api/aegis/state` count-only | **tested** |
| Agents | `orchestrator` `/api/v1/agents`, `/api/v1/missions`, `/api/v1/tasks`, cancel, approvals; `agent_defs`; `low_resource`; incoming Omniswarm 120-agent TS + resource-aware scheduler | full per-incoming `/api/aegis/omniswarm/*` mutation aliases; **not** launching 120 workers | agent tests, mission DAG, cancellation, budgets; `test_omniswarm`; diagnostics `active_workers` vs `defined_agents` vs `suggested_max_workers` | **partial** (defined=104 FastAPI /120 incoming; active_workers=0; no fabricated running) |
| Robotics | incoming Engineering OS + `SIMULATED_ONLY_NOT_PHYSICAL`, 20-stage, PID, 2-link, 9 templates; not in FastAPI | physical hardware (none; blocked); ROS 2 physical not verified | incoming robotics tests (simulated) | **simulated-only** |
| AI inference | FastAPI providers `/api/v1/providers*`, local-only, secure secret store; incoming Hardware Doctor + catalogue | **no Ollama/llama.cpp/model**; real local inference not runtime-tested; no auto-download | `/api/aegis/inference/local/status` honest; provider tests | **not_configured / not runtime-tested** |
| MiroFish/OASIS | incoming adapters + simulated pipeline + isolation; honest status | **no sidecar/source/runtime**; real runtime blocked | deterministic honest tests; no privileged auto-exec | **unconnected / simulated** |
| Overlay | Quickshell repo `apps/overlay`, transparent/always-on-top/interactive/click-through native, `BeneathTestWindow`, manual test, hotkey conflict | **physical click-through not verified** | qmllint + `qs` load; manual procedure | **manual_verification_required** |
| Native desktop | Tauri v2 scaffold; cargo check/build; **tauri build AppImage+deb**; Jarvis preserved; restrictive CSP; narrow IPC; no arbitrary shell | native launch/acceptance not run; existing launcher not replaced; Tauri/`/aegis-rc1` base nuance | cargo check/test/build; tauri build | **packaged, not launch-tested** |
| Providers | `providers.ProviderRegistry` `/api/v1/providers*`, secret store, external consent, local-only, provider_usage | real external provider not called (no key); model discovery partial | provider health/models tests; no keys printed | **configured-capable; not runtime-tested external** |
| Screen explanation | incoming screen workspace + secret redaction; no sensitive screenshots stored; explicit interaction | end-to-end w/ real provider not run | redaction + privacy tests | **implemented; not runtime-tested w/ provider** |
| **Diagnostics (2.4.1)** | `/api/aegis/diagnostics`, `/system/status`, `/diagnostics/export`, `/inference/local/status` real data; honest states; redacted; no secrets | `api_latency` client-measured; `frontend`/`overlay`/`native` honest not-tested | noauth→401; authed→200 real data; `test` suite | **tested** |

## Incoming `/api/aegis/*` vs authoritative `/api/v1/*`
Incoming-only `/api/aegis/*` **reads** adapted safe-read-only; **mutations denied by default**; authoritative operations use `/api/v1` with capability+approval+audit. **No new route bypasses authorization.** Full incoming-mutation aliasing = remaining (REMAINING_GAPS).
