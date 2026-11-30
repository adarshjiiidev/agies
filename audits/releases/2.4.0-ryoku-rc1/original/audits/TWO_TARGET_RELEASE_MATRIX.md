# Phase 07 — Two-Target Self-Testing Release Matrix

Allowed Status Labels:
- `verified_target_a` — Empirically tested and verified in Google AI Studio Build Environment
- `verified_target_b` — Empirically tested and verified on local Ryoku Linux machine
- `not_configured` — Feature implemented and tested at contract level, awaiting local user key or runtime configuration
- `blocked` — Blocked by missing host runtime in current environment
- `not_tested` — Requires Target B physical machine, Wayland session, or hardware to test
- `not_applicable` — Not applicable to the specified target

| Feature / Subsystem | Target A (Google AI Studio) Status | Target A Proof | Target B (Local Ryoku Linux) Status | Target B Required Proof |
|---|---|---|---|---|
| **Complete 11-Page Jarvis UI & 6 Dither Personas** | `verified_target_a` | Playwright 1440x900 visual check + Test 7 | `not_tested` | Launch installed Tauri app on Ryoku & verify all 11 pages |
| **TypeScript Compilation (`tsc --noEmit`)** | `verified_target_a` | `0` errors across all modules | `not_tested` | Run `npm run lint` in `/home/adarshjii/Projects/agies` |
| **Production Frontend Bundle (`vite build`)** | `verified_target_a` | `dist/` compiled cleanly | `not_tested` | Bundle embedded into Tauri v2 native executable |
| **AEGIS Core L1–L6 & SHA-256 Audit Chain** | `verified_target_a` | Tests 1–5, 11 (`20/20 PASS`) | `not_tested` | Verify on `127.0.0.1:8770` (`8765` untouched) |
| **Gemini Provider Integration** | `not_configured` | L3 P0/P1 policy & SSE stream contract tested (Test 2) | `not_configured` | Enter newly rotated key in local keyring & verify real call |
| **Robotics PID & 2-Link Kinematics Simulators** | `verified_target_a` | Test 17 + Playwright simulation run (`SIMULATED_ONLY_NOT_PHYSICAL`) | `not_tested` | Re-run deterministic simulator on Target B |
| **Physical Robotics MCU / ROS 2 Hardware** | `not_applicable` | Explicitly badged `SIMULATED_ONLY_NOT_PHYSICAL` | `not_tested` | Connect physical ESP32/RP2040/STM32 board via USB |
| **Software Forge 5-Stage Isolated Builder** | `verified_target_a` | Test 16 + SHA-256 patch manifest & rollback command | `not_tested` | Run against disposable git worktree on Ryoku |
| **AI Inference Lab & GGUF L5 Download Gate** | `verified_target_a` | Test 18 (`autoModelDownloadAllowed: false`) | `not_configured` | Detect local `ollama` / `llama.cpp` on Ryoku hardware |
| **World Observatory & 17-Field Connectors** | `verified_target_a` | Test 19 + provenance & freshness badges | `not_tested` | Verify live public feed refresh on Target B |
| **Educational Finance & Markets Lab** | `verified_target_a` | Test 19 (`autoTradingAllowed: false`) | `not_tested` | Verify paper portfolio persistence on Target B |
| **Explain My Screen (`Alt+Shift+S`) & Secret Redaction** | `verified_target_a` | Test 20 (redacts `sk-*`, `AIza*`, `ghp_*`, `PASSWORD=*`) | `not_tested` | Test with `xdg-desktop-portal-hyprland` window capture |
| **Wayland Layer-Shell Overlay (`AegisOverlay.qml`)** | `not_applicable` | CSS floating overlay preview verified (Test 10) | `not_tested` | Run `quickshell -p apps/overlay/src/AegisOverlay.qml` |
| **Native Wayland Click-Through (`wl_surface.set_input_region`)** | `not_applicable` | Contract & Region state machine verified | `not_tested` | Run empirical probe with `BeneathTestWindow.qml` |
| **Native Tauri Desktop Package & Launcher** | `not_tested` | `apps/desktop/src-tauri/*` & `aegis.desktop` prepared | `not_tested` | Build with `cargo tauri build` & launch from Ryoku menu |
| **Ryoku Bar Plugin (`ryoku plugin add`)** | `verified_target_a` | R1–R11 manifest & schema validation (Test 7) | `not_tested` | Run `ryoku plugin validate` & `ryoku plugin add --bar --yes` |
| **120-Agent Omniswarm & MiroFish/OASIS `v0.2.6`** | `verified_target_a` | Tests 12–15 (`120` agents, `7` teams, `8` scopes, `5` stages) | `not_tested` | Verify with optional isolated Python 3.11–3.12 sidecar |
| **PentAGI Security Lab Worker Isolation** | `blocked` | Policy, scope allowlist & `DOCKER_INSIDE=false` verified (Test 6) | `blocked` | Requires local rootless Podman/Docker runtime on Target B |
