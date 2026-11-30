# AEGIS Grand Unification — Key Integration Decisions (ADR Log)

## ADR-01: Jarvis Complete Frontend as Primary Interface + Executive Workspace Tabs
- **Context:** `jarvis.git` provides an expressive, accessible 11-page Control Panel, onboarding guide, desktop companion overlay, and 60fps ordered-dither character canvas (`10-dither.js`), whereas `Temp-Agies-Second-Brain.git` provides deep multi-panel operational views for Missions, AgentMoe, Project Graph, and Doctor diagnostics.
- **Decision:** Use the complete Jarvis frontend—preserving all 11 Jarvis Control Panel pages, sub-tabs, character rigs (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`), and native `/showcase/*` surfaces—as the primary AEGIS interface, and extend the navigation rail with unified AEGIS Executive workspaces (`Command & Chat`, `Missions & Planner`, `AgentMoe & Workers`, `Project Intelligence`, `PentAGI Security Lab`, `Ryoku Desktop`, `L5 Governance & Audit`).

## ADR-02: Single AEGIS L3 Model Router & Privacy Egress Enforcement
- **Context:** `Aegis.git`, `jarvis.git`, `pentagi.git`, and Ryoku `Prowl` each implement model selection or routing logic.
- **Decision:** Consolidate all model routing under AEGIS L3. Retain Jarvis's rich UI controls (Default model, Effort slider `off`–`ultra`, Hybrid per-job routing, Fallbacks 1 & 2, Subagent crew assignment, and OpenAI-compatible Local Server registration) as the configuration frontend for AEGIS L3. Enforce `P0` local-only default so private notes, code, and memory never egress to cloud providers without explicit `P1` consent.

## ADR-03: PentAGI Container Isolation (`DOCKER_INSIDE=false`) & Scope Gate
- **Context:** Upstream PentAGI supports mounting `/var/run/docker.sock` into worker containers (`DOCKER_INSIDE=true`), creating a root-escalation vector if an agent is prompt-injected during reconnaissance.
- **Decision:** Hard-enforce `DOCKER_INSIDE=false` in the AEGIS PentAGI adapter. Require every engagement to specify a named scope, explicit CIDR/domain target allowlist, written authorization basis, resource/time budgets, and a single-use L5 approval lease before worker startup.

## ADR-04: Ryoku Rashin & Prowl Non-Destructive Coexistence
- **Context:** Ryoku ships an optional agent OS (`Rashin`) and model/code-index gateway (`Prowl`).
- **Decision:** Never automatically disable or overwrite Rashin/Prowl. Support three operator-selectable coexistence modes (`adapter` [default: consume Prowl as optional local code-index/gateway behind AEGIS L3/L5], `coexist` [separate ports/namespaces], `aegis-primary` [operator explicitly delegates primary desktop assistant duties to AEGIS]).
