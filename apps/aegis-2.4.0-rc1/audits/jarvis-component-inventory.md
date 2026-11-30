# Jarvis & AEGIS Omniswarm Component Inventory

| Component File | Exported Symbols | Responsibility |
|---|---|---|
| `src/components/JarvisDitherAvatar.tsx` | `JarvisDitherAvatar` | 60fps 4x4 Bayer ordered-dither procedural canvas renderer for all 6 Jarvis personas (`jarvis`, `glayos`, `ultren`, `sarah`, `adrian`, `rita`) and 5 acts (`wave`, `hype`, `upset`, `remind`, `motivate`). |
| `src/components/JarvisControlPanels.tsx` | `JarvisControlPanels` | Complete 11-page Jarvis settings, models, hybrid routing, subagent crew, L4 memory, skills, schedule, voice, and system control center. |
| `src/components/AegisFloatingOverlay.tsx` | `AegisFloatingOverlay` | Always-Floating Transparent Overlay with opacity slider (`30%–100%`), real click-through (`pointer-events: none` / Wayland empty `wl_region`), recovery via `Alt+Shift+C` or top bar, and streaming Gemini Interactions API chat. |
| `src/components/AegisLearningAndSearch.tsx` | `AegisLearningCenter`, `GlobalCommandPalette` | Governed Continuous Learning Center (7 categories, L5 policy quarantine, 24-prompt benchmark & rollback), Incremental SHA-256 Project Code Indexer, and Global Search (`Ctrl+K`). |
| `src/components/AegisOmniswarmPanels.tsx` | `AegisOmniswarmControlCenter`, `AegisMiroFishSimulationStudio` | 120-Agent Workforce Directory across 10 departments, Resource-Aware Scheduler, 7-Stage Multi-Agent Task DAG & Consensus Room, 8-Scope Memory & 6-Point Security Probe, and 5-Stage MiroFish + OASIS `v0.2.6` Scenario Simulation Studio. |
| `src/components/AegisExecutivePanels.tsx` | `AegisExecutivePanels` | L3 Privacy-Aware Model Router, L6 Four-C Planner, L5 SafeFS Sandbox & Single-Use Lease Queue, PentAGI Isolated Security Lab (`DOCKER_INSIDE=false`), Ryoku Quickshell R1–R11 Validator, and Tamper-Evident SHA-256 Audit Ledger. |
