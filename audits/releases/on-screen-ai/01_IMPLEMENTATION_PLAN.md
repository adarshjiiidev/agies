# 01 — Implementation Plan

1. **Coordinate Grounding & OCR Pipeline (`screen_intel.rs`):**
   - Parse PNG IHDR width/height directly from validated PNG bytes.
   - Bind every capture to `capture_id`, `captured_at_ms`, `monitor` (`name`, `x`, `y`, `width`, `height`, `scale`), and `active_window`.
   - Convert screenshot pixel `(px, py, pw, ph)` <-> normalized `(0..1)` <-> Hyprland logical `(lx, ly, lw, lh)` accounting for negative monitor origins and `scale`.
   - Reject invalid geometry (NaN/inf, negative/zero area, out-of-bounds, >90% full-screen accidental boxes, stale `capture_id`).
   - Group Tesseract TSV into structured `OcrRegion` blocks/lines with `region_id`, `text`, `bbox`, `confidence`, `redacted`, `capture_id`.
   - Implement deterministic `find` (query match), `errors_and_warnings` (error/warning pattern match), and `summary_candidates` grounded in real OCR regions.
2. **Provider-Neutral Vision & Structured Reasoning (`screen_vision.mjs` + `aegis-sidecar.mjs`):**
   - Implement `provider_status()`, `analyze_screen()`, `explain_region()`, `cancel_analysis()`.
   - Enforce `CloudAIGateway` policy: never bypass Gemini eligibility, never fabricate AI answers, return honest `provider_not_configured` with OCR-grounded evidence when no vision provider is enabled.
   - Validate structured `HighlightTarget` output (`target_id`, `label`, `description`, `reason`, `region_type`, `source_region_ids`, `capture_id`, `normalized_bbox`, `confidence`, `evidence`, `uncertainty`, `recommended_visual_action`).
3. **Live Floating Native Overlay (`apps/overlay/src/AegisOverlay.qml` + `HighlightLayer.qml` + IPC):**
   - Keep Surface A (interactive floating companion) and add Surface B (`HighlightLayer`: `WlrLayer.Overlay`, `WlrKeyboardFocus.None`, `mask: emptyRegion` so highlights NEVER intercept clicks or steal focus).
   - Poll/read `/tmp/opencode/aegis-overlay-state.json` (`0600`) written atomically by `screen_intel.rs` (no TCP listener!) to render live rounded highlight rectangles, numbered badges, contextual labels, Guide/Focus/Explain/Compare/Find/Clear modes, and auto-expire stale captures.
   - Also render synchronized highlight/evidence cards inside the Tauri companion UI (`App.tsx`).
4. **Sidecar & Tauri Wiring (`screen.*`):**
   - Add `screen_capture_and_ocr`, `screen_find`, `screen_analyze`, `screen_highlight`, `screen_highlight_clear`, `screen_status`, `screen_cancel` in `main.rs` and `screen.*` methods in `aegis-sidecar.mjs`.
5. **Testing, Installation & Live Desktop Acceptance:**
   - Rust unit tests (coordinate conversion, negative origins, DPI scale, invalid geometry, stale capture, OCR grouping, redaction), Node tests (vision schema validation, no-provider behavior, prompt-injection resistance, `screen.*` protocol), live Hyprland desktop tests (real terminal error, browser/editor, no-text, Quickshell live overlay spawn + `hyprctl layers` verification), rebuild + `scripts/aegis-native-os-install.sh --activate`, and write all 17 reports.
