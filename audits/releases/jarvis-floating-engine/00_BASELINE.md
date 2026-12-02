# 00 — Baseline (`feature/jarvis-floating-engine`)

- **Starting Commit:** `5043db80` (`feature/aegis-final-stabilization`, ahead of `feature/aegis-total-completion` `3ce15d79`)
- **Stabilization Branch:** `feature/jarvis-floating-engine`
- **Backup Bundle:** `~/.aegis-integration-backups/floating-engine-*/agies.bundle`, `aegis.db.bak`, `hypr/`
- **Active Services:** `aegis.service` (`127.0.0.1:8765`, PID 1044), `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID 1043), `aegis-native-companion.service` (`aegis-desktop` PID `94549`, `aegis-sidecar.mjs` PID `94587`).
- **Quickshell:** Installed at `/usr/bin/quickshell`; `AegisOverlay.qml` & `HighlightLayer.qml` not yet running persistently as a separate surface.
