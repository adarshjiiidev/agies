# 03 — Screen Capture and OCR Pipeline

- **Modules:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/portal.rs`, `screen_intel.rs`, `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/portal_screenshot.py`
- **Capture Flow:**
  1. `screen_capture_and_ocr(consent, interactive)` enforces `consent == true`.
  2. Invokes `portal_screenshot.py` (`org.freedesktop.portal.Screenshot` DBus with race-free `handle_token` signal subscription).
  3. Validates PNG magic bytes, `IHDR` dimensions (`1..=16384`), and `<= 25 MiB` size limit.
  4. Runs `tesseract <png> stdout --psm 6 tsv` and groups rows by `(block_num, par_num, line_num)` into `OcrRegion` items.
  5. Redacts secrets via `portal::redact_secrets`.
  6. Unlinks the temporary PNG immediately after OCR extraction (`portal::cleanup_capture`).
- **Live Desktop OCR Verification:** Captured `eDP-1` (`1920x1080`, `696,525` B), `tesseract` recognized `383` word tokens, ephemeral PNG unlinked.
- **Classification:** Implemented, Built, Tested (`PASS_TESTED_NOT_PHYSICALLY_VERIFIED` for interactive portal dialog click).
