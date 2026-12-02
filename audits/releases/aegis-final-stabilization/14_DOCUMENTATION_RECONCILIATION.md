# 14 — Documentation Reconciliation

- **Updated:** `README.md` now accurately documents the deployed 3-service loopback topology:
  - `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, authoritative RC1 FastAPI)
  - `aegis-native-companion.service` (Tauri v2 host + stdio sidecar -> `127.0.0.1:8770`)
  - `aegis.service` (`127.0.0.1:8765`, legacy workstation service preserved untouched)
  - Safe non-colliding test commands for FastAPI, Rust, Node, and Frontend.
