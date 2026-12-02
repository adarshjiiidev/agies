# 05 — Native Wayland Live Layer (`LiveScreenLayer.qml`)

## 1. Implementation
- File: `apps/overlay/src/LiveScreenLayer.qml`, instantiated in `apps/overlay/src/AegisOverlay.qml`.
- Uses `Quickshell.Wayland` `PanelWindow` per `Quickshell.screens` monitor (`WlrLayer.Overlay`, `namespace: "aegis-live-layer"`, `WlrLayershell.exclusiveZone: 0`, full-screen anchors, `color: "transparent"`).
- **Passive by default:** `mask: liveScope.isSelecting ? fullRegion : emptyRegion` (`emptyRegion = Region { width: 0; height: 0 }`) and `WlrKeyboardFocus: liveScope.isSelecting ? WlrKeyboardFocus.OnDemand : WlrKeyboardFocus.None`.
- No `GDK_BACKEND=x11` or XWayland workarounds are used.
