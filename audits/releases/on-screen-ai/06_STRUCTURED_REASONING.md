# 06 — Structured Reasoning & Prompt-Injection Resistance

- **Modules:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/screen_vision.mjs`, `screen_intel.rs`
- **Schema (`HighlightTarget`):** `target_id`, `label`, `description`, `reason`, `region_type` (`text`, `heading`, `error`, `warning`, `button_candidate`, `input_candidate`, `navigation_candidate`, `selected_region`, `important_region`, `user_requested_region`, `unknown`), `source_region_ids`, `capture_id`, `normalized_bbox`, `logical_bbox`, `confidence`, `evidence`, `uncertainty`, `recommended_visual_action`.
- **Validation (`validateHighlightTarget`):**
  - Rejects stale `capture_id`.
  - Rejects unverifiable `source_region_ids` not present in the capture's OCR region set.
  - Validates `normalized_bbox` bounds and clamps `confidence` to `0..=1`.
- **Prompt-Injection Resistance:**
  - All screen OCR text and provider responses are tagged `untrusted_screen_content: true`.
  - Screen content cannot invoke tools, shell commands, or bypass `screen_capture_and_ocr` consent.
- **Classification:** Implemented, Built, Tested (`screen_vision.test.mjs` 2/2 pass).
