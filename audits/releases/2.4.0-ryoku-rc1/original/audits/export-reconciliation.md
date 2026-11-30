# Phase 11 — Three-Way Export Reconciliation Plan

- **Staging Directory on Target B:** `/home/adarshjii/Projects/agies/handoff/incoming/AEGIS_EXPORT/`
- **Rule:** Never extract `AEGIS_EXPORT.zip` directly over the root of `/home/adarshjii/Projects/agies`.

## Three-Way Reconciliation Matrix

| Path / Subsystem | Existing Monorepo Role | Incoming AI Studio Export Role | Reconciliation Decision |
|---|---|---|---|
| `src/core/aegisEngine.ts` | Existing L1–L6 Core | Expanded L1–L6 Core + Omniswarm + Learning + Engineering OS hooks | **Merge Carefully** — Keep existing SQLite/monorepo persistence adapters while adopting expanded domain methods |
| `src/core/omniswarmEngine.ts` | Not present or baseline | Complete 120-Agent Workforce + MiroFish & OASIS v0.2.6 engine | **Adopt Incoming** |
| `src/core/engineeringOsEngine.ts` | Not present | Complete 20-Stage Robotics Lab, PID/Kinematics Sim, Software Forge, AI Inference Lab, World Observatory, Explain My Screen | **Adopt Incoming** |
| `src/components/*` | Baseline UI | Complete 11-Page Jarvis UI + 14 Workspaces + Floating Overlay | **Adopt Incoming** |
| `apps/overlay/src/AegisOverlay.qml` | Native QML overlay | Updated QML overlay with `wl_surface.set_input_region` empty Region mask & port 8770 | **Keep Existing / Merge** |
| `apps/overlay/tests/BeneathTestWindow.qml` | Click-through test window | Preserved empirical click-through probe window | **Keep Existing** |
| `server.ts` | Existing backend / bridge | Express API + SSE Bus with 48 routes | **Wrap / Merge Carefully** — Bind to `127.0.0.1:8770`, never overwrite existing service on `127.0.0.1:8765` |
