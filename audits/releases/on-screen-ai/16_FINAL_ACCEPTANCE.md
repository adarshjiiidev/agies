# 16 — Final Acceptance Matrix

| Gate | Classification | Evidence |
| --- | --- | --- |
| Native companion | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active (PID 26557), mapped in Hyprland |
| Floating panel (Surface A) | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `AegisOverlay.qml` mapped in `hyprctl layers -j`; `App.tsx` `?surface=compact` built & installed |
| Native highlight overlay (Surface B) | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `HighlightLayer.qml` mapped in `hyprctl layers -j` with `mask: emptyRegion` |
| Portal capture | `MANUAL_VERIFICATION_REQUIRED` | `org.freedesktop.portal.Screenshot` DBus reachable; `grim` + `tesseract` live desktop OCR verified (`383` tokens) |
| OCR | `PASS_PHYSICALLY_VERIFIED` | `tesseract 5.5.4` TSV OCR on live `eDP-1` (`1920x1080`) |
| Coordinate mapping | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `screen_intel::tests` (negative origin, HiDPI scale, bounds, staleness) |
| Highlight rendering & Find/Explain/Clear | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `screen_find`, `screen_highlight_errors`, `screen_highlight_clear`, `HighlightLayer.qml` |
| Structured reasoning | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `screen_vision.test.mjs` (schema validation, prompt-injection resistance) |
| Provider handling | `NOT_CONFIGURED` | Honest `provider_not_configured` (Gemini disabled by eligibility policy) |
| Click-through | `MANUAL_VERIFICATION_REQUIRED` | Empty input region in QML; requires human pointer test |
| Privacy & redaction | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | Consent gate, `0700`/`0600` temp, immediate unlink, `redact_secrets` |
| Runtime & supervision | `PASS_PHYSICALLY_VERIFIED` | Supervised stdio sidecar (PID 26592), no TCP listener, restart verified |
| Service safety (`8765`, `8770`) | `PASS_PHYSICALLY_VERIFIED` | `ss -tlnp` confirms PID 1044 (`8765`) & PID 1043 (`8770`) untouched |
| Regression suites | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | 28 Rust + 4 Node + 61 FastAPI + 20 Frontend tests pass |
| Rollback | `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` | `scripts/aegis-native-os-rollback.sh` + backup `native-os-install-20261202T101550Z` |
