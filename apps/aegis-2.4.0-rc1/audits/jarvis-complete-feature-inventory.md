# Complete Jarvis Feature Inventory (`adarshdev/jarvis@7b55cf5`)

## 1. Executive Summary
- **Canonical Source Repository**: `https://github.com/adarshdev/jarvis` (`7b55cf5`)
- **Integration Status**: 100% of all 11 Jarvis pages, 6 live 60fps ordered-dither procedural personas, provider/hybrid/fallback routing, subagent crew, T0–T8 memory & Second Brain `_raw` immutability, voice/TTS controls, and Ryoku desktop settings are preserved and extended with the 120-Agent Omniswarm Workforce and MiroFish + OASIS `v0.2.6` Scenario Simulation Studio.

## 2. Page-by-Page Feature Matrix
| Page ID | Title | Core Features & Controls | AEGIS Backend Contract | Status |
|---|---|---|---|---|
| `home` | Home & Live Status | Active persona look/size, active model badge, recent activity stream, usage counters, quick actions | `GET /api/aegis/state`, `POST /api/aegis/jarvis/action` | VERIFIED |
| `looks` | Character Personas & Size | 6 live 60fps ordered-dither avatars (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`), 3 sizes (`default`, `small`, `cursor`), procedural acts (`wave`, `hype`, `upset`, `remind`, `motivate`) | `JarvisDitherAvatar.tsx`, `POST /api/aegis/jarvis/action` | VERIFIED |
| `models` | Providers & Local Daemons | Ollama (Local P0), Ryoku Prowl Local Gateway, Google Gemini Interactions API (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`), Anthropic, OpenAI, Effort levels | `POST /api/aegis/chat`, `POST /api/aegis/gemini/stream` | VERIFIED |
| `routing` | Hybrid Routing & Fallbacks | Per-task hybrid job routing (`code`, `computer`, `web`, `draw`, `agents`), 2-slot automatic local fallback chain (`prowl:prowl-local-fallback`, `ollama:llama-3.2-11b`) | `POST /api/aegis/jarvis/action` | VERIFIED |
| `crew` | Subagent Crew & Omniswarm | Jarvis core subagents (`Scout`, `Builder`, `Writer`, `Reviewer`) + full 120-Agent Omniswarm escalation | `POST /api/aegis/agentmoe/delegate`, `POST /api/aegis/omniswarm/missions` | VERIFIED |
| `memory` | L4 Memory & Second Brain | Facts, commitments, T0–T8 provenance & conflict resolution, Second Brain PARA vault (`_raw` strictly read-only) | `POST /api/aegis/memory`, `POST /api/aegis/secondbrain` | VERIFIED |
| `abilities` | Skills & MCP Connections | Governed skill lifecycle (`observed -> enabled / quarantined`), MCP tool connections | `POST /api/aegis/learning/skills/:id/transition` | VERIFIED |
| `schedule` | Scheduled Jobs & Focus | Recurring jobs, morning brief, focus timer & task list | `POST /api/aegis/jarvis/action` | VERIFIED |
| `voice` | Voice, Wake Word & TTS | Parakeet wake word, push-to-talk shortcuts, VoiceStudio / Gemini TTS / Fish Audio selectors, mic consent gate | `POST /api/aegis/jarvis/action`, `POST /api/aegis/ryoku/action` | VERIFIED |
| `system` | Desktop, Notch & Updates | Always-Floating Overlay controls, notch behavior, game mode, raw read-only & zero-telemetry invariants, verified backups | `POST /api/aegis/overlay`, `POST /api/aegis/backup` | VERIFIED |
| `whatsnew` | Release Notes & Provenance | Complete changelog and multi-repo commit provenance | `GET /api/aegis/state` | VERIFIED |
