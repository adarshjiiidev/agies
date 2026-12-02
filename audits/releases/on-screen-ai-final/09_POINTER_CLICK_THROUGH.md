# 09 — Pointer Click-Through

- **Implementation:** `HighlightLayer.qml` sets `WlrLayershell.keyboardFocus: WlrKeyboardFocus.None` and `mask: Region { width: 0; height: 0 }`; `AegisOverlay.qml` separates Surface A (`mask: root.clickThrough ? emptyRegion : interactiveRegion`) from Surface B (`HighlightLayer`).
- **Classification:** `MANUAL_VERIFICATION_REQUIRED` — physical mouse click-through over live browser/terminal/editor/file-manager windows requires human pointer interaction (`apps/overlay/tests/clickthrough-manual-test.md`).
