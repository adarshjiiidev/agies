# JARVIS_UPSTREAM_SOURCE_AUDIT — EricTechPro/jarvis

## Acquisition / pin (PART A)
- Upstream: `https://github.com/EricTechPro/jarvis`, branch **main**.
- Local checkout: `/home/adarshjii/Projects/jarvis-upstream` (cloned this phase; **never modified**; no install scripts run).
- **Commit SHA:** `af7465f849d64f9bfffef4519e50ca0d4670e23e`.
- **Commit date:** `2026-11-27T01:23:01-07:00`; author **Eric Tech**; subject `✨ [feat] jarvis: initial build`.
- **License:** GNU AGPL-3.0 (`LICENSE`). Notices: `THIRD_PARTY_NOTICES.md`.
- **Tracked files:** **417**. `git status` clean after clone; `npm ci` created only project-local `node_modules` in `showcase/tauri/sidecar` (not upstream source changes).
- Provenance backup: `~/.aegis-integration-backups/jarvis-upstream-forensics-20261201T104443Z/` (git bundle + upstream git metadata).

## Complete tree discovery (PART B)
Key paths discovered from `git ls-files` (not assumed):
- Docs: `docs/settings.classic.example.json`, `docs/settings.live.example.json`, `docs/art/*`, `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, `PRIVACY.md`, `SECURITY.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`.
- Web UI: `showcase/desktop.html`, `showcase/jarvis/*.js` (23 modules incl. `core.js`, `jarvis.js`, `10-dither.js`, `agent.js`, `agent-home.js`, `agent-panel.js`, `agent-tools.js`, `ask-bar.js`, `host.js`, `sidebar.js`, `voice-out.js`, `world.js`, `sfx.js`, `notch.js`, `minis.js`, `ink.js`, `ink3d.js`, `pen.js`, `markdown.js`), `showcase/panel/*`, `showcase/onboarding/*`, `slides/*`.
- Node sidecar: `showcase/tauri/sidecar/*.mjs` (59 top-level modules incl. `sidekick.mjs`, `tools.mjs`, `safety.mjs`, `mcp.mjs`, `secondbrain.mjs`, `store.mjs`, `brain.mjs`, `skills.mjs`, `sync.mjs`, `secrets.mjs`, `providers.mjs`, `live.mjs`, `livebrain.mjs`, `livecall.mjs`, `gemini.mjs`, `speaker.mjs`, `fish.mjs`, `speech.mjs`, `voicemode.mjs`, `voicemodel.mjs`, `voicestudio.mjs`, `codex.mjs`, `claudecode.mjs`, `route.mjs`, `limits.mjs`, `loopguard.mjs`, `pointing.mjs`, `draw.mjs`, `jobs.mjs`, `marks.mjs`), tests `test/*.test.mjs` (108).
- Tauri: `showcase/tauri/src-tauri/{Cargo.toml,build.rs,tauri*.conf.json,src/*.rs,voice/*.swift,hands/*.swift,shared/*.swift,voice-win/src/*.rs,hands-win/src/*.rs}`, `build.sh`, `bundle.sh`, `fetch-node.sh`.
- Install scripts inspected but **not run**: `get.sh`, `get.ps1`, `showcase/tauri/build.sh`, `sidecar/bundle.sh`, `sidecar/fetch-node.sh`.

## Research method
Every relevant source was read completely by direct file reads and four independent source-audit passes covering: (1) Tauri Rust/lifecycle, (2) sidecar agent loop/tools/MCP, (3) voice/screen/computer control, (4) memory/settings/providers, plus (5) vendored-vs-upstream comparison. No README-only claims; code paths/functions quoted.

## Actual upstream tests (executed safely, PART K)
`cd showcase/tauri/sidecar && npm ci --no-audit --no-fund && npm test` → **exit 0**; full output `audits/releases/2.4.1/upstream-npm-test.log` (229 lines). Runner `test/run.mjs` gives each test its own temp `HOME`/`USERPROFILE`. Skips recorded honestly (Windows-only `winopen`, macOS-only hands paths).

## Important source facts (verified, not assumed)
- Main shell `showcase/tauri/src-tauri/src/main.rs` (2093 lines); sidecar brain `sidekick.mjs` (3219 lines); tool registry `tools.mjs` (822–1235); safety `safety.mjs`.
- Startup has **no default window** (`tauri.conf.json: "windows": []`); tray/panel/overlays only.
- Sidecar speaks **line-delimited JSON over stdio**; stdout is protocol, logs go to stderr.
- No `src-tauri/capabilities/` directory; `csp:null` and `withGlobalTauri:true` in upstream config — AEGIS must NOT copy that permissive posture (see RECONCILIATION).
- Upstream contains local model runtime (Parakeet) + Ollama/LM Studio adapters; AEGIS stays **cloud-only, zero local models** per mission.
