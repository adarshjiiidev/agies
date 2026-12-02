# 09 — Security and Privacy

- **Consent & Ephemerality:** `screen_capture_and_ocr` requires `consent == true`; PNGs live only in `0700` `/tmp/opencode/aegis-captures/` (`0600`) and are unlinked immediately after OCR extraction.
- **Redaction:** `portal::redact_secrets` strips `AIza...`, `sk-...`, `ghp_...`, `xoxb-...`, JWTs, PEM private key blocks, and `token=`/`secret=`/`password=`/`api_key=` before returning OCR regions or writing overlay state.
- **Audit Redaction:** `audit_native("native.screen.capture_ocr", ...)` logs only `regions` count, `redactions` count, and `"content_logged": false`.
- **Safe Guidance Only:** `os.click`, `os.type`, and `os.shell` remain `blocked`; no `uinput`/`ydotool` installed.
- **No Network Listeners:** Overlay state uses `0600` atomic file `/tmp/opencode/aegis-overlay-state.json`; sidecar uses stdio JSONL only.
- **Protected Services:** `127.0.0.1:8765` (`aegis.service`) and `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`) untouched.
