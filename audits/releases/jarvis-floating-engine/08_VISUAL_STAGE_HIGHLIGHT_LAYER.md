# 08 — Visual Stage & Highlight Layer (Surface C)

## 1. Implementation
- File: `apps/overlay/src/HighlightLayer.qml`
- `WlrLayer.Overlay`, `namespace: "aegis-highlight-layer"`, `WlrKeyboardFocus.None`, `mask: Region { width: 0; height: 0 }`.
- Watches `/tmp/opencode/aegis-overlay-state.json` written by `screen_intel::write_overlay_state`.
- Renders bounding boxes, corner target reticle rings, focus dim backdrop (`mode === "focus"`), and screen-clamped numbered badges (`#1`, `#2`, ...) with evidence text.
