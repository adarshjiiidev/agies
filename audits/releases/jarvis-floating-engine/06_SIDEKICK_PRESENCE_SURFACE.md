# 06 — Sidekick Presence Surface (Surface A)

## 1. QML Component
- File: `apps/overlay/src/SidekickPresence.qml`
- Integrated into `apps/overlay/src/AegisOverlay.qml` (`ShellRoot` -> `SidekickPresence { id: sidekickPresence; theme: theme; monoFont: martian.name }`).
- Anchored top-right (`WlrLayershell.anchors.top: true`, `WlrLayershell.anchors.right: true`, `WlrLayershell.exclusiveZone: 0`).
- Renders concentric Jarvis orb + RMS-reactive outer halo + state label (`LISTENING`, `TRANSCRIBING`, `THINKING`, `TOOL ACTIVE`, `SCREEN VISION`, `SPEAKING`, `APPROVAL`, `ERROR`, `JARVIS READY`, `STANDBY`).
- Verified with `/usr/lib/qt6/bin/qmllint` and `quickshell -p apps/overlay/src/AegisOverlay.qml` (`Configuration Loaded`).
