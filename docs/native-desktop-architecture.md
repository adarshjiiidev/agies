# Native Desktop Architecture
One AEGIS backend; one shared state. Full app = complete Jarvis UI **bundled locally** (not a website); separate **native Quickshell/Wayland layer-shell overlay**; small Ryoku plugin; user service; CLI. Pre-existing 8765 untouched; ours configurable (8770). No second DB; no second daemon. 
**Reported done:** overlay QML verified loads; plugin validated; backend 46 tests. **Not yet:** full packaged native app installed; empirical click-through; screenshots reviewed; Gemini live. See `docs/PHASES_30.md` + `audits/`.
