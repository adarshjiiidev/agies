# 11 — Floating Overlay Implementation

- **Source:** `apps/overlay/src/AegisOverlay.qml` and `apps/overlay/src/JarvisTheme.qml` (Quickshell / Wayland).
- **Static QML Verification:** `/usr/lib/qt6/bin/qmllint apps/overlay/src/AegisOverlay.qml apps/overlay/src/JarvisTheme.qml` exited with code `0` (1 minor `missing-property` warning on `AegisOverlay.qml:224`).
- **Service State:** Overlay service remains **inactive / disabled** per policy until physical click-through and focus behavior are manually verified using `apps/overlay/tests/BeneathTestWindow.qml` and `apps/overlay/tests/clickthrough-manual-test.md`.
- **Compact Companion Alternative:** Tauri's `?surface=compact` window (`380×260`) is operational inside the native host and reuses the Jarvis dither avatar and CSS design system.
