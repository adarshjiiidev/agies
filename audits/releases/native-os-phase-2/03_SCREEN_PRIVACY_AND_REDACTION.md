# 03 — Screen Privacy, OCR & Secret Redaction

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/portal.rs` (`redact_secrets`, `extract_ocr`, `validate_png_file`)
- **Installed OCR Engine:** `tesseract 5.5.4` (`leptonica-1.87.0`) detected at `/usr/bin/tesseract`.

## Privacy & Redaction Controls
- **No permanent screenshot storage:** Captures are stored only in `0700` `/tmp/opencode/aegis-captures/` (`0600` file mode) and removed via `portal_cleanup`.
- **No image bytes in logs:** `audit_native("native.portal.capture", ...)` and `audit_native("native.portal.ocr", ...)` record only `consent`, `interactive`, and `"content_logged": false`.
- **Optional OCR (`extract_ocr`):** Runs `tesseract <path> stdout --psm 6 tsv` to extract word text, confidence, and bounding boxes (`x, y, w, h`), and passes all text through `redact_secrets`.
- **Secret Redaction (`redact_secrets`):** Redacts `AIza...` (Google API keys), `sk-...`, `ghp_...`, `xoxb-...`, JWTs (`eyJ...`), PEM private key blocks, and `token=`/`secret=`/`password=`/`api_key=` assignments. Verified by `portal::tests::redacts_api_keys_tokens_and_pem`.
- **Vision Gateway Policy:** `vision_provider_status` reports `provider_not_configured`; Gemini remains disabled under the existing eligibility gate.
- **Status:** **Implemented and tested** (redaction + cleanup + validation); Cloud Vision **Not configured**.
