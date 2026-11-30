# Jarvis Feature Inventory (`adarshjiiidev/jarvis.git` @ `7b55cf5`)

## 1. Frontend & Companion Interaction Features (`showcase/jarvis/`)

| Module | File | Capabilities & Behavior | Unified AEGIS Disposition |
| :--- | :--- | :--- | :--- |
| **Core Math & Event Helpers** | `core.js` | Clamping, spring physics, color utilities, event emitters | **Adopt** (Preserved in `/public/showcase/jarvis/core.js` & React canvas wrapper) |
| **Character & Rig Engine** | `jarvis.js`, `people.js` | 6 distinct character rigs (`jarvis`, `glayos`, `ultren`, `sarah`, `adrian`, `rita`), facial expressions, eye tracking, wave/hype/shrug/think animations | **Adopt** (Preserved intact in both header avatar & Appearance Look tiles) |
| **Bayer Dither Matrix Renderer** | `10-dither.js`, `12-sidekick.js` | Ordered dithering post-processor, CRT scanline appear/vanish effects, pixel-accurate scaling | **Adopt** (Live 60fps canvas rendering in Unified UI) |
| **Glass Card & Pixel UI Kit** | `glass.js`, `markdown.js` | Notched pixel-corner frames (`clip-path`), safe DOM markdown parser (`dir="auto"`, RTL support, tables, code blocks) | **Adopt** |
| **Agent Performative Tools** | `agent.js`, `agent-tools.js` | Visual tool-call animations (`look`, `screenshot`, `read`, `write`, `bash`, `search`, `click`, `type`) | **Adopt & Bridge** to AEGIS L5 capability events |
| **Step Trail & Research Panel** | `agent-cards.js`, `agent-panel.js`, `agent-home.js` | Multi-step execution progress cards (`Trail`), draggable streaming markdown Research Panel (`.rp`), active subagent drawer | **Adopt & Bridge** to AEGIS L6 Four-C Planner & AgentMoe |
| **Desktop Ask Bar & Sidebar** | `ask-bar.js`, `sidebar.js`, `notch.js` | Summonable floating command input, screen region question (`areaask`), top notch/capsule mode | **Adopt & Bridge** to AEGIS Command & Ryoku Quickshell bar |
| **Audio & Procedural SFX** | `sfx.js`, `voice-out.js` | WebAudio procedural UI sounds (`focus`, `scan`, `shutter`, `tick`, `error`, `page`, `poof`), streaming PCM voice playback | **Adopt** (Respecting `state.sound` toggle) |

---

## 2. Node Sidecar Capabilities (`showcase/tauri/sidecar/`)

| Sidecar Module | Primary Responsibility | Tests in `sidecar/test/` | Unified AEGIS Integration |
| :--- | :--- | :--- | :--- |
| `brain.mjs` / `livebrain.mjs` | Conversation turn management, system prompt assembly, Gemini Live session handling | `live.test.mjs`, `livebrain.test.mjs`, `reply.test.mjs` | **Rebuild & Bridge** into AEGIS L3 AI Kernel + L6 Executive |
| `providers.mjs` / `local.mjs` / `route.mjs` | Provider catalog, Ollama/LM Studio discovery, OpenAI-compatible server registration, hybrid & fallback routing | `providers.test.mjs`, `local.test.mjs`, `route.test.mjs`, `hybrid.test.mjs`, `fallbacks.test.mjs` | **Adopt & Unify** under AEGIS L3 Model Router |
| `safety.mjs` / `loopguard.mjs` | Deny-by-default command/path filtering, `HANDS_OFF` protected app list, infinite tool-loop prevention | `safety.test.mjs`, `loopguard.test.mjs`, `skipallow.test.mjs` | **Adopt & Strengthen** inside AEGIS L5 Governance Pipeline |
| `store.mjs` / `secondbrain.mjs` / `sync.mjs` | Facts & commitments persistence, PARA Second Brain directory mapper (`_raw` immutable, `_context`, `_research`, `projects`, `.agents`), cross-device sync | `store.test.mjs`, `secondbrain.test.mjs`, `sync.test.mjs` | **Adopt & Unify** under AEGIS L4 Memory & Vault Engine |
| `skills.mjs` / `subagents.mjs` / `mcp.mjs` / `jobs.mjs` | Skill markdown learning/loading, Scout/Builder/Writer subagent delegation, MCP client connections, cron routines | `skills.test.mjs`, `subagents.test.mjs`, `mcp.test.mjs`, `jobs.test.mjs` | **Adopt & Unify** under AEGIS Capabilities, AgentMoe, and Cadence |
| `voicemode.mjs` / `voicemodel.mjs` / `voicestudio.mjs` / `speech.mjs` / `wakename.mjs` | Classic vs Live voice mode, local Parakeet ASR model management, VoiceStudio local TTS integration, custom wake word | `voicemode.test.mjs`, `voicemodel.test.mjs`, `voicestudio.test.mjs`, `speech.test.mjs`, `wakename.test.mjs` | **Adopt & Bridge** through AEGIS Voice & Privacy Consent API |
| `diagnostics.mjs` / `errors.mjs` / `limits.mjs` | Redacted diagnostic bundle generation, structured error codes (`E01`–`E39`), rate-limit cooldown tracking | `diagnostics.test.mjs`, `errors.test.mjs`, `limits.test.mjs` | **Adopt & Unify** into AEGIS Doctor & Observability |
