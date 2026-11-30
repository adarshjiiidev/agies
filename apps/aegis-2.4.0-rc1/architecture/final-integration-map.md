# Phase 11 — Final AEGIS Monorepo Integration Architecture Map

```
/home/adarshjii/Projects/agies
├── apps/
│   ├── desktop/src-tauri/       # Tauri v2 Native Desktop Host (org.ryoku.aegis.desktop, port 8770)
│   └── overlay/
│       ├── src/AegisOverlay.qml # Native Wayland LayerShell Overlay (wl_surface.set_input_region)
│       └── tests/BeneathTestWindow.qml
├── src/
│   ├── core/
│   │   ├── aegisEngine.ts       # L1-L6 Core, SHA-256 Audit Chain, L3 Router, L4 Memory, L5 Leases, PentAGI
│   │   ├── omniswarmEngine.ts   # 120-Agent Workforce, 10 Departments, 7 Teams, 8 Scopes, MiroFish/OASIS v0.2.6
│   │   ├── engineeringOsEngine.ts # Robotics Lab (20 Stages + PID/Kinematics), Software Forge, AI Inference, World Observatory
│   │   └── aegisEngine.test.ts  # 20 Automated Unit & Integration Tests
│   └── components/              # Complete 11-Page Jarvis UI + 14 Workspaces + 60fps Ordered-Dither Avatar
├── integrations/ryoku/ryoku-plugins/aegis/ # Validated Ryoku Bar Plugin (R1-R11 PASS)
├── packaging/
│   ├── ryoku/aegis.desktop      # XDG Desktop Entry
│   └── systemd/                 # systemd --user units (aegis-core.service on 8770, aegis-overlay.service)
├── scripts/
│   ├── target-b-preflight-and-reconcile.sh
│   ├── target-b-install-ryoku.sh
│   └── build-release-handoff.ts
├── audits/                      # Complete Phase 01-24 Truthful Audit Reports
└── handoff/                     # EXPORT_MANIFEST.json, EXPORT_REPORT.md, API_CONTRACTS.md
```
