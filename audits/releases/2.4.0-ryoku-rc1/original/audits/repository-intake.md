# AEGIS Unified Rebuild — Repository Intake & Forensic Snapshot

**Audit Timestamp:** 2026-11-29T08:25:00Z  
**Protected Intake Workspace:** `/tmp/aegis-sources` (symlinked at `./sources`)  
**Verification Method:** Live `git ls-remote`, `git clone`, branch/tag/submodule verification, and baseline test execution.

---

## 1. Cloned Repositories & Commit Inventory

| Role | Repository URL | Default Branch | Evaluated HEAD Commit SHA | Branches Verified | Submodules | Working Tree Status | License |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AEGIS Core** | `https://github.com/adarshjiiidev/Aegis.git` | `main` | `00786500c319d92d3b57cac8c12ae5f8e2f01925` | `origin/main` | None (`.gitmodules` absent) | Clean | Proprietary / Internal AEGIS Governance |
| **Jarvis Primary UI & Sidecar** | `https://github.com/adarshjiiidev/jarvis.git` | `main` | `7b55cf5ebdd37e08a2753c654e841b6a90494708` | `origin/main` | None | Clean | AGPL-3.0 (`LICENSE`, `THIRD_PARTY_NOTICES.md`) |
| **PentAGI Security Subsystem** | `https://github.com/adarshjiiidev/pentagi.git` | `main` | `cffed9485aa1cca70762cd08a57ac62a80406258` | `origin/main` | None | Clean | MIT + PentAGI EULA (`LICENSE`, `EULA.md`, `NOTICE`) |
| **Temp-Agies-Second-Brain** | `https://github.com/adarshjiiidev/Temp-Agies-Second-Brain.git` | `master` | `9239961dfba47690cf5e922b1b34fbd0ccb70ddb` | `origin/master`, `origin/main` (`0078650`), `origin/second-brain` (`72e2f0a`) | None | Clean | Internal / Multi-Crate Rust + Python + React |
| **Ryoku Linux Reference** | `https://github.com/Ryoku-dev/ryoku.git` | `main` | `0bf11741b22f69f22ad2733025671c7d0a5e1a47` | `origin/main`, `origin/hyperion`, `origin/nixos`, `origin/unstable-dev` | None | Clean | GPL-3.0 (`LICENSE`, `NOTICE`) |
| **PentAGI Official Upstream** | `https://github.com/vxcontrol/pentagi.git` | `main` | `cffed9485aa1cca70762cd08a57ac62a80406258` | `origin/main` | None | Clean (Parity Verified) | MIT + PentAGI EULA |

---

## 2. Repository History & Architectural Findings

### 2.1 `adarshjiiidev/Aegis.git` (`00786500c319d92d3b57cac8c12ae5f8e2f01925`)
- **Commit History Inspected:**
  - `0078650` — `Intial Commit`
  - `fc5ae63` — `Phase 8 L8 Imp`
  - `02b7aa7` — `Phase 8 Base`
  - `baa4633` — `Phase 8 Updates`
  - `d13906a` — `G7 Updates`
- **Architecture & Package Manifests:**
  - `pyproject.toml`: Python `>=3.12` package `aegis` with layered modules under `src/aegis/`:
    - `l1_core`: DI container, errors, health probes, runtime supervisor (`runtime.py`, `supervisor.py`).
    - `l2_foundation`: Configuration, crypto, event bus, SQLite persistence, plugin loader, scheduler, telemetry.
    - `l3_intelligence`: `ai_kernel` (model registry, privacy-aware router, accounting, credential scrubber, Groq/local providers).
    - `l4_memory`: Typed memory store (`store.py`, `manager.py`, `models.py`, `policies.py`, `search.py`, `graph.py`, `markdown.py`, `p07/`).
    - `l5_execution`: Deny-by-default governance pipeline (`pipeline.py`, `audit/`, `permission/`, `policy/`, `risk/`, `sandbox/`, `verify/`, `rollback/`).
    - `l6_planning`: Goal decomposition, intent parser, decision engine, orchestration, reflection, recovery, task graph (`planning/`, `orchestration/`).
    - `agentmoe`: Multi-agent coordinator (`core/`, `delegation/`, `models/`, `protocols/`, `security/`, `swarm/`, `tools/`, `workers/`).
    - `capabilities`: Capability store, discovery providers, MCP registry (`registry_v2/`, `mcp/`, `invocation/`).
  - `Cargo.toml`: 5 Rust workspace crates (`aegis_audit_chain`, `aegis_crypto`, `aegis_ffi_common`, `aegis_graph_core`, `aegis_search_core`).
  - **Tests:** 58 Python test modules across `tests/agentmoe`, `tests/integration_l1l2`, `tests/integration_l3`, `tests/integration_l4`, `tests/integration_l5`, `tests/integration_l6`, `tests/integration_p08`.

### 2.2 `adarshjiiidev/jarvis.git` (`7b55cf5ebdd37e08a2753c654e841b6a90494708`)
- **Commit History Inspected:**
  - `7b55cf5` — `feat: implement Jarvis server and showcase framework`
  - `af7465f` — `✨ [feat] jarvis: initial build`
- **Architecture & Package Manifests:**
  - Root `package.json`, `server.ts`, `server-logic.mjs`, `server-logic.test.mjs`, `index.html`.
  - Complete Jarvis frontend under `showcase/`:
    - `showcase/panel/index.html`, `panel.css`, `panel.js` (1,515 lines), `whatsnew.json`: 11-page pixel-art & Martian Mono control center (`Home`, `Memory`, `Abilities`, `Model`, `Appearance`, `Speaking`, `Listening`, `Shortcuts`, `General`, `Second brain`, `What's new`).
    - `showcase/onboarding/index.html`, `onboarding.css`, `onboarding.js`, `fonts/` (`doto.woff2`, `martian-mono.woff2`, `readex-pro-arabic.woff2`).
    - `showcase/desktop.html`: Interactive desktop companion canvas with Ask Bar, Trail cards, Research Panel, Sidebar, and look switcher.
    - `showcase/jarvis/*.js`: 22 modular frontend & canvas engines (`core.js`, `jarvis.js`, `people.js`, `10-dither.js`, `12-sidekick.js`, `agent.js`, `agent-cards.js`, `agent-home.js`, `agent-panel.js`, `agent-tools.js`, `ask-bar.js`, `glass.js`, `host.js`, `ink.js`, `ink3d.js`, `markdown.js`, `minis.js`, `notch.js`, `pen.js`, `sfx.js`, `sidebar.js`, `voice-out.js`, `world.js`).
  - Complete Tauri 2 + Node sidecar under `showcase/tauri/`:
    - `showcase/tauri/sidecar/*.mjs`: 54 Node ESM sidecar modules (`brain.mjs`, `livebrain.mjs`, `providers.mjs`, `safety.mjs`, `secondbrain.mjs`, `skills.mjs`, `subagents.mjs`, `mcp.mjs`, `voicemode.mjs`, `voicestudio.mjs`, `wakename.mjs`, etc.) + 64 unit test suites under `sidecar/test/`.
    - `showcase/tauri/src-tauri/`: Rust Tauri shell (`main.rs`, `linux.rs`, `sidecar.rs`, `voice.rs`, `snapshot.rs`, `tap.rs`, `fullscreen.rs`), plus `voice-win` and `hands-win`.
  - **Baseline Test Run:** `node --test server-logic.test.mjs` — **4/4 PASS** (`duration_ms: 151.5`).

### 2.3 `adarshjiiidev/pentagi.git` (`cffed9485aa1cca70762cd08a57ac62a80406258`)
- **Upstream Comparison:** Exact commit parity (`cffed9485aa1cca70762cd08a57ac62a80406258`) with `https://github.com/vxcontrol/pentagi.git` (`main`).
- **Architecture:**
  - `backend/`: Go 1.24+ server with GraphQL (`gqlgen`), REST controllers, 38 SQL migrations (`backend/migrations/sql/20241026...` to `20260722...`), Docker worker orchestration (`backend/pkg/docker/client.go`), Graphiti/Neo4j integration, and multi-provider LLM templates.
  - `frontend/`: React + TypeScript + Tailwind + Apollo GraphQL UI with pages for `dashboard`, `flows`, `knowledges`, `resources`, `settings`, `templates`, `login`.
  - `docker-compose.yml`: Defines `pentagi`, `pgvector`, `scraper`, and optional `graphiti`/`neo4j` and `langfuse`/`observability` stacks.

### 2.4 `adarshjiiidev/Temp-Agies-Second-Brain.git` (`9239961dfba47690cf5e922b1b34fbd0ccb70ddb`)
- **Commit History Inspected:**
  - `9239961` — `merge: pull Rust crates, src/aegis Python core, integration tests from temp-brain/main + all dashboard fusion work`
  - Notice `origin/main` in `Temp-Agies-Second-Brain` points to `00786500c319d92d3b57cac8c12ae5f8e2f01925` (the exact `Aegis.git` commit!), while `origin/master` (`9239961`) merges the Aegis L1–L6 core and Rust crates with the 14-panel React desktop (`HomePanel`, `ChatPanel`, `AgentTabs`, `VaultExplorer`, `ObsidianGraph`, `PCMonitor`, `SkillsPanel`, `ModelsPanel`, `ToolsPanel`, `ActivityFeed`, `TaskBoardPanel`, `SystemGraphPanel`, `VoicePanel`, `DoctorPanel`) and 45 Python backend modules under `backend/`.

### 2.5 `Ryoku-dev/ryoku.git` (`0bf11741b22f69f22ad2733025671c7d0a5e1a47`)
- **Architecture & Contracts Inspected:**
  - Version `1.1.0` (`VERSION`, `CODENAME`).
  - `docs/plugins.md`: Defines the 11 mandatory Ryoku Quickshell plugin rules (R1–R11), `manifest.json` schema, `service/Main.qml`, `content/Widget.qml`, `content/Panel.qml`, and `ryoku plugin new/validate/add` CLI lifecycle.
  - `docs/rashin.md`: Defines Rashin (optional agent OS) and Prowl (model gateway, code index, and skill source).
  - `docs/compositors.md` & `docs/hyprland-plugins.md`: Defines compositor abstraction across Hyprland, Niri, and Wayfire.
