# Phase 02 — Final Feature Preservation Audit

| Subsystem | UI Route / Workspace | Backend Endpoint(s) | Target A Status | Target B Status | Tests Present |
|---|---|---|---|---|---|
| Complete 11-Page Jarvis UI + 6 Dither Personas | `jarvis-panel` (11 sub-pages) | `/api/aegis/jarvis/action`, `/api/aegis/memory` | `verified_target_a` | `not_tested` | Test 7 |
| Always-Floating Transparent Overlay | Global overlay + `apps/overlay/src/AegisOverlay.qml` | `/api/aegis/overlay` | `verified_target_a` (CSS preview) | `not_tested` (Wayland QRegion required) | Test 10 |
| 120-Agent Omniswarm Workforce & Task DAG | `omniswarm` | `/api/aegis/omniswarm/*` | `verified_target_a` | `not_tested` | Tests 12, 13, 15 |
| MiroFish & OASIS `v0.2.6` Simulation Studio | `mirofish` | `/api/aegis/mirofish/*` | `verified_target_a` | `not_tested` | Tests 14, 15 |
| Governed Continuous Learning & Code Indexer | `learning` | `/api/aegis/learning/*`, `/api/aegis/projects/*` | `verified_target_a` | `not_tested` | Tests 8, 9 |
| PentAGI Security Lab Adapter | `pentagi` | `/api/aegis/pentagi*` | `verified_target_a` (Policy/Scope) | `blocked` (Docker/Podman runtime required) | Test 6 |
| Robotics Engineering Lab (20 Stages + PID/Kinematics + 9 Templates) | `robotics-lab` | `/api/aegis/os/robotics/*` | `verified_target_a` (`SIMULATED_ONLY_NOT_PHYSICAL`) | `not_tested` (Physical MCU requires USB hardware) | Test 17 |
| Software Forge (5-Stage Isolated Builder) | `software-forge` | `/api/aegis/os/forge/build` | `verified_target_a` | `not_tested` | Test 16 |
| AI Inference Lab & Hardware Doctor (No Auto-Download) | `ai-inference-lab` | `/api/aegis/os/inference/*`, `/api/aegis/os/hardware/profile` | `verified_target_a` | `not_configured` (Local Ollama/llama.cpp required) | Test 18 |
| World Observatory, 17-Field Connectors & Markets (`autoTradingAllowed: false`) | `world-observatory` | `/api/aegis/os/world/layer`, `/api/aegis/os/finance/position` | `verified_target_a` | `not_tested` | Test 19 |
| Keyboard-Triggered Explain My Screen (`Alt+Shift+S` + Secret Redaction) | `customization-os` | `/api/aegis/os/desktop/explain-screen` | `verified_target_a` | `not_tested` (Wayland portal capture on Target B) | Test 20 |
| Customization Studio & Hyprland Conflict Detector | `customization-os` | `/api/aegis/os/customization` | `verified_target_a` | `not_tested` | Test 20 |
