# AEGIS Unified Architecture & Ownership Model

## 1. Architectural Topology

```text
                       RYOKU LINUX (Hyprland / Wayland)
                                      |
                    Quickshell Bar Plugin (ryoku-plugins/aegis)
                                      |
                                      v
            AEGIS PRIMARY INTERFACE (Complete Jarvis UI + Executive Workspace)
            ├── Live 60fps Bayer Dither-Matrix Companion (6 Character Looks)
            ├── Complete 11-Page Jarvis Control Panel & Ask Bar
            └── AEGIS Executive Views (Missions, AgentMoe, PentAGI Lab, Ryoku, Audit)
                                      |
                        AUTHENTICATED LOOPBACK API (/api/aegis/*)
                                      |
        +-----------------------------+-----------------------------+
        |                             |                             |
        v                             v                             v
  AEGIS L1-L2 CORE             AEGIS L3 AI KERNEL            AEGIS L4 MEMORY
  - Supervisor & Health        - Privacy Router (P0/P1/P2)   - T0-T8 Typed Memory
  - Event Bus & Redaction      - Local Default (Ollama)      - Provenance & Conflicts
  - Backup & Restore           - Hybrid & Effort Sliders     - Jarvis Facts & Commits
  - System Doctor              - Prowl Optional Adapter      - Second Brain PARA & Graph
        |                             |                             |
        +-----------------------------+-----------------------------+
                                      |
                                      v
                        AEGIS L6 EXECUTIVE & AGENTMOE
                        - Four-C Planner (Clarify/Constrain/Compile/Certify)
                        - Mission & Task DAG Scheduler
                        - 14 Specialist AgentMoe Roles + Jarvis Subagents
                                      |
                                      v
                      AEGIS L5 GOVERNANCE & AUDIT AUTHORITY
                      - Deny-by-Default Capability Pipeline
                      - Single-Use Expiring Approval Leases
                      - Descriptor-Safe Filesystem Capabilities
                      - SHA-256 Tamper-Evident Hash-Chained Audit Ledger
                                      |
        +-----------------------------+-----------------------------+
        |                             |                             |
        v                             v                             v
  JARVIS INTERACTION           PENTAGI SECURITY LAB          RYOKU / HYPRLAND
  - Voice Mode (Classic/Live)  - Explicit Target Allowlist   - Window/Workspace IPC
  - VoiceStudio / Gemini TTS   - Authorization Basis & L5    - Quickshell Bar Sync
  - Push-to-Talk & Wake Word   - DOCKER_INSIDE=false Guard   - Rashin/Prowl Coexistence
```

## 2. Core Invariants
1. **Single Executive Brain**: AEGIS L1–L6 is the sole authority for planning, permissions, model routing, and audit logging.
2. **Jarvis-First Primary Experience**: The complete Jarvis interface—including all 11 Control Panel pages, sub-tabs, dither-matrix character rigs, fonts, and companion surfaces—is preserved and wired directly to AEGIS contracts.
3. **Isolated Security Lab**: PentAGI never runs on boot, never mounts the host Docker socket (`DOCKER_INSIDE=false`), and cannot scan any target outside an L5-approved engagement allowlist.
4. **Native Ryoku Compliance**: Integrates via a R1–R11 validated Quickshell plugin and short-lived allowlisted Hyprland IPC calls without altering shipped Ryoku files or disabling Rashin/Prowl without operator consent.
