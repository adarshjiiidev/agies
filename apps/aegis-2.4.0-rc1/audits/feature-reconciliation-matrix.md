# AEGIS Clean-Room Unified Rebuild — Feature Reconciliation Matrix

> Canonical mirror of `/architecture/feature-reconciliation-matrix.md` required by Phase 12 audit deliverables.

Every meaningful capability discovered across `Aegis.git` (`0078650`), `jarvis.git` (`7b55cf5`), `pentagi.git` (`cffed94`), `Temp-Agies-Second-Brain.git` (`9239961`), and `ryoku.git` (`0bf1174`) is classified below.

| Source Repo | Original Feature / Module | Disposition | Unified Implementation Location | API / Contract | Data Ownership | Security Boundary | Current State |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Jarvis** | Complete 11-Page Control Panel & Sub-tabs | **Adopt** | `src/App.tsx`, `/public/showcase/panel/` | `/api/aegis/jarvis/*` | AEGIS Canonical State | Loopback API | `READY` |
| **Jarvis** | 6 Live Bayer Dither-Matrix Character Looks (`10-dither.js`) | **Adopt** | `src/components/JarvisDitherAvatar.tsx`, `/public/showcase/jarvis/` | Canvas Engine + `/api/aegis/jarvis/appearance` | AEGIS Preferences | Local Canvas | `READY` |
| **Jarvis** | Onboarding Setup Guide & Desktop Overlay (`onboarding/`, `desktop.html`) | **Adopt & Bridge** | `/public/showcase/onboarding/`, `/public/showcase/desktop.html` | Bridged to `/api/aegis/*` | AEGIS Canonical State | Same-Origin Sandbox | `READY` |
| **Jarvis** | Second Brain PARA Folder Mapper (`_raw` immutable) | **Adopt** | `src/core/aegisEngine.ts` | `POST /api/aegis/secondbrain` | AEGIS L4 Vault | `rawReadOnly: true` | `READY` |
| **AEGIS Core** | L1–L6 Executive, L3 Privacy Router, L4 T0–T8 Memory, L5 Governance & SHA-256 Audit Chain | **Rebuild** | `src/core/aegisEngine.ts`, `server.ts` | `/api/aegis/*` | AEGIS SQLite / State | Deny-by-default L5 + Hash Chain | `READY` |
| **AEGIS Core** | 8 Governed Filesystem Capabilities + Four-C Planner + 14-Role AgentMoe | **Rebuild** | `src/core/aegisEngine.ts` | `/api/aegis/capabilities/*`, `/api/aegis/missions`, `/api/aegis/agentmoe/*` | AEGIS L5/L6 | Descriptor-safe paths + L5 single-use leases | `READY` |
| **PentAGI** | Scoped Security Lab, Target Allowlist, Specialist Agents & Report Export | **Wrap & Preserve Separately** | `src/core/pentagiEngine.ts` | `/api/aegis/pentagi/*` | PentAGI Isolated Store | L5 Approval + `DOCKER_INSIDE=false` | `READY` |
| **PentAGI** | Unisolated Host Docker Socket Mount (`/var/run/docker.sock`) | **Reject** | Blocked in `src/core/pentagiEngine.ts` | N/A | N/A | Critical Host Escape Risk | `BLOCKED` (By Design) |
| **Ryoku** | Quickshell Bar Plugin (`aegis`), Hyprland IPC, Rashin/Prowl Coexistence & `aegis` CLI | **Adopt & Bridge** | `integrations/ryoku/ryoku-plugins/aegis/`, `bin/aegis`, `src/core/ryokuAdapter.ts` | `/api/aegis/ryoku/*` | Ryoku Host / AEGIS Plugin | PluginKit R1–R11 + L5 Desktop Gate | `READY` |
