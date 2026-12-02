# 08 — Highlight Layer Acceptance

- **Source:** `apps/overlay/src/HighlightLayer.qml` + `apps/overlay/src/AegisOverlay.qml`
- **Verification:**
  - Qt6 `qmllint`: Exit 0.
  - Live `quickshell` run: `hyprctl layers -j` confirmed `aegis-jarvis-overlay` and `aegis-highlight-layer` mapped with 0 stderr errors.
  - `screen_intel.rs` unit tests: 4 tests pass (negative origin, HiDPI scale, invalid/full-screen bbox rejection, TTL/monitor staleness, redacted TSV grouping).
- **Classification:** `PASS_AUTOMATED_TESTED` for layer-shell mapping and geometry; `MANUAL_VERIFICATION_REQUIRED` for visual inspection over arbitrary user apps.
