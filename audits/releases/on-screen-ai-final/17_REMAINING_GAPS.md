# 17 — Remaining Gaps

1. **Physical Keyboard `ALT+SPACE` & Pointer Click-Through (`MANUAL_VERIFICATION_REQUIRED`):** The Hyprland binding (`modmask 8, space`) and `--ctl toggle` socket channel are verified live, and `HighlightLayer.qml` uses `mask: emptyRegion`, but physical human keypress/pointer interaction over browser/terminal/editor windows requires manual user testing.
2. **Interactive Portal Screenshot Dialog (`MANUAL_VERIFICATION_REQUIRED`):** Clicking confirm/cancel in the XDG Desktop Portal prompt requires human interaction.
3. **Semantic Vision & Speech Providers (`NOT_CONFIGURED`):** Gemini remains disabled by eligibility policy and `LOCAL_INFERENCE_ENABLED=false`; OCR-grounded capabilities (`Find`, `Errors`, coordinates, clear) work without a cloud provider.
