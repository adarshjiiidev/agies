# 09 — Screen Capture & Portals

## 1. Verified Runtime Portal Matrix (`portal_capabilities`)
- `org.freedesktop.portal.Screenshot` (v2): **available** (`portal_screenshot.py` used for authorized capture).
- `org.freedesktop.portal.ScreenCast` (v6): **available** (`AvailableSourceTypes=7`, `AvailableCursorModes=3`).
- `org.freedesktop.portal.InputCapture` (v1): **available** (`SupportedCapabilities=3`, barrier-based).
- `org.freedesktop.portal.GlobalShortcuts` (v1): **available**.
- `org.freedesktop.portal.RemoteDesktop`: **not exposed** on `org.freedesktop.portal.Desktop`.
- `tesseract` OCR: **available**.

## 2. Self-Capture Suppression
- `screen_capture_and_ocr` and `screen_submit_selection` transition `PresenceManager` to `screen_capturing` and wait `80ms` before invoking the portal, then always restore `idle` / `passive` even on failure.
