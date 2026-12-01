# JARVIS_IMPLEMENTATION_MATRIX — AEGIS 2.4.1

States: **Implemented+tested**, **Implemented-not-runtime-tested**, **Configured/disabled**, **Not-configured**, **Simulated**, **Manual-verification-required**, **Blocked**.

| Upstream interaction (af7465f) | AEGIS status | Evidence / exact action |
|---|---|---|
| Hold-to-talk chord + wake name | **Not configured** (manual) | Source audited; no mic capture/global hotkey imported. AEGIS UI must show disabled state; no fake transcript. |
| Voice transcript (`partial`/`final`) | **Not configured** | `onVoice`/`onSpoken` traced; no STT runtime; no key. |
| Spoken replies / TTS / interrupt | **Not configured** | Fish/Gemini/VoiceStudio audited; cloud provider disabled; no audio. |
| Conversation + tool loop | **Simulated (client) + governed authority** | Incoming engines 20/20 tests; FastAPI `/api/v1` authoritative; no gg-agent sidecar. |
| Screen explanation | **Simulated / privacy-aware** | Redaction preserved; no OS capture imported; explicit consent required; no screenshot storage. |
| Screen highlight / drawing | **Not configured** (manual) | Upstream `ink.swift`/`draw.mjs` audited; AEGIS Quickshell overlay manual test only. |
| Pointer guidance / click / type | **Blocked by safety boundary** | `classify_command` blocks shell; no UInput/CGEvent; no auto actions. |
| App context (`frontWindow`) | **Configured (adapter)** | `build_context()` uses real DB state, not active-window OS query. |
| Memory context (`<live-state>`) | **Implemented+tested** | `build_context()` real counts; no private content; 9 tests. |
| Skill management | **Simulated** | Incoming learning/skills UI; no upstream skill installer. |
| MCP management | **Classification only** | `classify_mcp_server()` always ASK; no MCP client. |
| Reminders / jobs | **Governed FastAPI tasks** | `/api/v1/tasks`, `/api/v1/missions` + approvals; no upstream `jobs.json` imported. |
| Tool discovery | **Implemented+tested** | `describe_tools()` from real OpenAPI + SafeFS roots. |
| Settings | **Partial** | AEGIS diagnostics + adapter; no full upstream settings schema. |
| Tray / desktop show-hide | **Configured/disabled** | AEGIS systemd + Jarvis launcher; no upstream tray helper. |
| Floating overlay | **Implemented-not-physical-tested** | JARVIS-styled Quickshell overlay loads; `MANUAL_VERIFICATION_REQUIRED` for click-through. |
| Session state | **Governed** | AEGIS auth sessions + audit; no upstream session files. |
| Diagnostics | **Implemented+tested** | `/api/aegis/diagnostics` + `/jarvis/context` real data. |
| Executive L1–L6 / Omniswarm / Forge / Robotics / Observatory | **Simulated client + governed API available** | incoming 20 tests; FastAPI 61; no physical hardware/trading. |

## Tests executed this phase
- Upstream `npm test`: **exit 0** (`upstream-npm-test.log`, 229 lines; Windows-only skips recorded).
- AEGIS: FastAPI **61 passed**, including **9 new** governance tests.
- Live endpoints on `127.0.0.1:8770`: `/api/aegis/jarvis/context` 200 auth / 401 noauth; `/jarvis/tools` 200; `/jarvis/safety` returns `block` with `no_execution:true`.
- `qmllint` clean + `qs` Configuration Loaded (previous phase); overlay service inactive.

## Never claimed
No live Gemini/cloud call; no model available; no physical click-through; no physical robotics; no unrestricted shell; no second authority; no 8765 touch.
