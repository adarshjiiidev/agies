# AEGIS Clean-Room Unified Architecture (`docs/architecture.md`)

See also `docs/unification/UNIFIED_ARCHITECTURE.md` and `docs/unification/SERVICE_OWNERSHIP_MATRIX.md`.

## Summary
AEGIS is a local-first personal AI operating platform for Ryoku Linux built around:
1. **Complete Jarvis Frontend**: All 11 Control Panel pages (`Home`, `Memory`, `Abilities`, `Model`, `Appearance`, `Speaking`, `Listening`, `Shortcuts`, `General`, `Second brain`, `What's new`), 6 live 60fps ordered-dither character looks (`10-dither.js`), Setup Guide, and Desktop Companion Overlay.
2. **AEGIS L1–L6 Executive Core**:
   - **L1 Core**: Runtime supervisor, health probes, system doctor.
   - **L2 Foundation**: Loopback API, event bus, secret redaction, verified snapshot backup/restore.
   - **L3 AI Kernel**: Privacy-aware P0/P1/P2 model router, local Ollama/LM Studio/Prowl default, Effort levels (`off`..`ultra`), hybrid routing, fallbacks.
   - **L4 Memory**: T0–T8 typed memory, provenance, conflict detection/resolution, Second Brain PARA vault (`_raw` read-only), and project code graph.
   - **L5 Governance**: Deny-by-default capability registry, descriptor-safe filesystem operations, single-use expiring approval leases, and SHA-256 hash-chained tamper-evident audit ledger.
   - **L6 Executive**: Four-C Planner (`Clarify`, `Constrain`, `Compile`, `Certify`), mission DAGs, and 14-role AgentMoe coordinator.
3. **PentAGI Security Lab**: Separately isolated cybersecurity subsystem requiring explicit target allowlists, written authorization basis, L5 approval, and `DOCKER_INSIDE=false`.
4. **Native Ryoku Integration**: R1–R11 compliant Quickshell bar plugin (`integrations/ryoku/ryoku-plugins/aegis/`), allowlisted Hyprland IPC adapter, Rashin/Prowl coexistence modes, and `bin/aegis` CLI.
