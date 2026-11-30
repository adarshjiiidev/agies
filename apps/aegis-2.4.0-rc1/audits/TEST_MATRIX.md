# Two-Target Self-Testing Matrix & Export Readiness Audit

| ID | Workspace | Feature | Target A (Google AI Studio) | Target B (Exported Ryoku PC) | Automated Test Reference |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `VER-01` | Command Centre | Complete 11-Page Jarvis UI + 6 Ordered-Dither Avatars + L5 SHA-256 Audit Chain | `integration_tested` | `implemented` | `src/core/aegisEngine.test.ts` (Tests 1–6) |
| `VER-02` | Agent Workforce | 120-Agent Catalogue + 7-Stage Task DAG + Resource-Aware Worker Pool Scheduler | `integration_tested` | `implemented` | `src/core/aegisEngine.test.ts` (Tests 11–13) |
| `VER-03` | Software Forge | 5-Stage Discovery, Isolated Branch Patching, Secret/License Scan & Rollback | `automated_tested` | `implemented` | `src/core/aegisEngine.test.ts` (Test 16) |
| `VER-04` | Robotics Lab | 20-Stage Curriculum + PID/2-Link Kinematics Simulator + Low-Voltage BOM Generator | `automated_tested` | `not_verified` (awaiting physical USB MCU on Ryoku) | `src/core/aegisEngine.test.ts` (Test 17) |
| `VER-05` | AI Inference Lab | GGUF Model Catalogue (No Auto-Download) + L5 Download Approval Lease + Benchmarks | `automated_tested` | `not_configured` (awaiting local llama.cpp weights) | `src/core/aegisEngine.test.ts` (Test 18) |
| `VER-06` | World Observatory & Finance | Provenance-Tagged Globe Layers + Multi-Source Uncertainty + Non-Trading Paper Portfolio | `automated_tested` | `implemented` | `src/core/aegisEngine.test.ts` (Test 19) |
| `VER-07` | Desktop & Customization | `Alt+Shift+S` Redacted Screen Explanation + Hyprland Hotkey Conflict Detector | `automated_tested` | `not_verified` (awaiting physical Wayland session) | `src/core/aegisEngine.test.ts` (Test 20) |
