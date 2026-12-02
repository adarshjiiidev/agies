# 06 — Overlay Physical Acceptance

- **Source:** `apps/overlay/src/AegisOverlay.qml`, `apps/overlay/src/JarvisTheme.qml`
- **Test Harness:** `apps/overlay/tests/BeneathTestWindow.qml`, `apps/overlay/tests/clickthrough-manual-test.md`
- **Static Check:** `/usr/lib/qt6/bin/qmllint apps/overlay/src/AegisOverlay.qml apps/overlay/src/JarvisTheme.qml` exited `0` (1 minor `missing-property` warning on `AegisOverlay.qml:224`).
- **Physical Acceptance Status:** **MANUAL_VERIFICATION_REQUIRED**
  - Automated agents cannot physically move a human pointer to click inside the overlay, toggle click-through, and click an underlying application window while observing visual transparency and Wayland input-region pass-through.
  - Per policy, the Quickshell overlay service remains **disabled / inactive** until the user completes the 13-step physical checklist in `apps/overlay/tests/clickthrough-manual-test.md`.
