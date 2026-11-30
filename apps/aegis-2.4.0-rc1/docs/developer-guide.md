# AEGIS Developer Guide (`docs/developer-guide.md`)

## Codebase Structure
- `src/core/aegisEngine.ts`: Pure, deterministic TypeScript implementation of AEGIS L1–L6 (Model Router, T0–T8 Memory & Conflict Engine, L5 Governance Pipeline & SHA-256 Hash Chain, L6 Four-C Planner, 14-Role AgentMoe Coordinator, PentAGI Isolation Validator, Ryoku/Hyprland Adapter, Backup/Restore, and complete Jarvis Control Panel state machine).
- `src/core/aegisEngine.test.ts`: Comprehensive `node:test` unit and integration suite verifying all L1–L6 invariants, Jarvis actions, PentAGI isolation (`DOCKER_INSIDE=false`), and Ryoku plugin rules.
- `server.ts`: Express + Vite full-stack server exposing `/api/aegis/*` and serving the preserved Jarvis showcase runtime under `/showcase/*`.
- `src/components/JarvisDitherAvatar.tsx`: Live HTML5 Canvas wrapper driving the authentic Jarvis ordered-dither shader (`10-dither.js`, `jarvis.js`, `people.js`).
- `src/App.tsx`: Unified Jarvis-first primary frontend and AEGIS Executive workspace.
- `integrations/ryoku/ryoku-plugins/aegis/`: R1–R11 compliant Ryoku Quickshell plugin.
- `bin/aegis`: Native service lifecycle & diagnostic CLI.
