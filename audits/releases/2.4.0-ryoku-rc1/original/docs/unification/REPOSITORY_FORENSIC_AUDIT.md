# AEGIS Grand Unification — Repository Forensic Audit

**Audit Date:** 2026-11-29  
**Repositories Inspected:**
1. `https://github.com/adarshjiiidev/Aegis.git` (`main` @ `00786500c319d92d3b57cac8c12ae5f8e2f01925`)
2. `https://github.com/adarshjiiidev/jarvis.git` (`main` @ `7b55cf5ebdd37e08a2753c654e841b6a90494708`)
3. `https://github.com/adarshjiiidev/pentagi.git` (`main` @ `cffed9485aa1cca70762cd08a57ac62a80406258`)
4. `https://github.com/adarshjiiidev/Temp-Agies-Second-Brain.git` (`master` @ `9239961dfba47690cf5e922b1b34fbd0ccb70ddb`)
5. `https://github.com/Ryoku-dev/ryoku.git` (`main` @ `0bf11741b22f69f22ad2733025671c7d0a5e1a47`)

---

## 1. Forensic Summary by Repository

### 1.1 Repository A: `Aegis.git` (`00786500c319d92d3b57cac8c12ae5f8e2f01925`)
- **Languages & Frameworks:** Python 3.12+ (`pyproject.toml`), Rust 2021 edition (`Cargo.toml` with 5 workspace crates: `aegis_audit_chain`, `aegis_crypto`, `aegis_ffi_common`, `aegis_graph_core`, `aegis_search_core`).
- **Architectural Layers Verified:**
  - `src/aegis/l1_core`: Dependency injection (`di/`), structured error taxonomy (`errors/`), health probes (`health/`), runtime lifecycle supervisor (`runtime.py`, `supervisor.py`).
  - `src/aegis/l2_foundation`: Config loader (`config/`), Ed25519/SHA-256 crypto (`crypto/`), pub-sub event bus (`event_bus/`), SQLite WAL persistence (`persistence/`), scheduler (`scheduler/`), redacted telemetry (`telemetry/`).
  - `src/aegis/l3_intelligence/ai_kernel`: Privacy-tiered model routing (`P0` local-only, `P1` consent-gated, `P2` public), usage accounting, credential scrubber, provider registry.
  - `src/aegis/l4_memory`: T0–T8 memory hierarchy, provenance tracking, conflict resolution, markdown projection, knowledge graph (`graph.py`, `p07/`).
  - `src/aegis/l5_execution`: Deny-by-default capability execution pipeline (`pipeline.py`), risk analyzer (`risk/`), permission engine (`permission/`), single-use approval leases, sandbox (`sandbox/`), tamper-evident hash chain (`audit/`), independent post-action verification (`verify/`), rollback (`rollback/`).
  - `src/aegis/l6_planning`: Goal decomposition, intent parser, Four-C planning (`planning/`), recovery, reflection, and `agentmoe/` multi-agent coordinator.
- **Tests:** 58 Python test modules covering L1–L6, P07 memory, P08 capabilities, and AgentMoe security guards.

### 1.2 Repository B: `jarvis.git` (`7b55cf5ebdd37e08a2753c654e841b6a90494708`)
- **Languages & Frameworks:** HTML5/CSS3/ESM Vanilla JS showcase (`showcase/jarvis/*.js`, `showcase/panel/*`, `showcase/onboarding/*`, `showcase/desktop.html`), Node.js ESM sidecar (`showcase/tauri/sidecar/*.mjs`), Rust Tauri 2 desktop shell (`showcase/tauri/src-tauri/`), Swift macOS helpers, Rust Windows/Linux voice & hands helpers.
- **License:** AGPL-3.0 (`LICENSE`) + SIL OFL 1.1 fonts (`Doto`, `Martian Mono`, `Readex Pro`).
- **Key Findings:**
  - Contains a complete, accessible, pixel-notched 11-page Control Panel (`Home`, `Memory`, `Abilities`, `Model`, `Appearance`, `Speaking`, `Listening`, `Shortcuts`, `General`, `Second brain`, `What's new`) and a 60fps ordered-dither character engine (`10-dither.js`) with 6 distinct character rigs (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`).
  - Contains 54 modular sidecar files including `secondbrain.mjs` (PARA folder mapper with immutable `_raw`), `safety.mjs` (tool guardrails), `voicestudio.mjs` (local TTS integration), and `subagents.mjs` (`Scout`, `Builder`, `Writer`).
  - **Duplicate/Overlap Identified:** Jarvis sidecar maintains its own `providers.mjs`, `route.mjs`, `store.mjs`, and `safety.mjs`. In the unified platform, the complete Jarvis UI and interaction contracts are retained as the primary interface, while routing, memory, and safety are backed by canonical AEGIS L3, L4, and L5 authorities.

### 1.3 Repository C: `pentagi.git` (`cffed9485aa1cca70762cd08a57ac62a80406258`)
- **Languages & Frameworks:** Go 1.24 backend (`gqlgen` GraphQL, REST, 38 PostgreSQL/pgvector SQL migrations, Docker SDK), React + TypeScript + Tailwind frontend.
- **License:** MIT License + Supplemental `EULA.md` (requires explicit target authorization; prohibits critical infrastructure attacks).
- **Key Findings:**
  - Specialist multi-agent security workflows (`pentester`, `coder`, `installer`, `searcher`, `memorist`, `adviser`, `reflector`, `enricher`, `reporter`).
  - **Critical Security Finding (`P-CRIT-01`):** `backend/pkg/docker/client.go` mounts `/var/run/docker.sock` into worker containers when `DOCKER_INSIDE=true`. Unified AEGIS hard-blocks `DOCKER_INSIDE=true` and enforces explicit target allowlists + L5 single-use operator approvals.

### 1.4 Repository D: `Temp-Agies-Second-Brain.git` (`9239961dfba47690cf5e922b1b34fbd0ccb70ddb`)
- **Languages & Frameworks:** React 19 + Vite + Tailwind frontend (`14` desktop panels), Python backend (`45` modules under `backend/`), and merged `Aegis.git` Rust crates + `src/aegis` core.
- **Key Findings:** Contributes the `TaskBoardPanel`, `SystemGraphPanel`, `ObsidianGraph`, `VaultExplorer`, `DoctorPanel`, and `ProjectIntelligence` modules, which are merged into the unified Jarvis-first AEGIS workspace.

### 1.5 Repository E: `Ryoku-dev/ryoku.git` (`0bf11741b22f69f22ad2733025671c7d0a5e1a47`)
- **Key Findings:** Ryoku `1.1.0` uses Quickshell + `Ryoku.PluginKit` (rules R1–R11 in `docs/plugins.md`), compositor providers (`Hyprland`, `Niri`, `Wayfire`), and ships an optional `Rashin` agent OS + `Prowl` model/code-index gateway (`docs/rashin.md`).
