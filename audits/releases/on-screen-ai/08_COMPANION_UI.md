# 08 — Companion UI (`App.tsx` `?surface=compact`)

- **Source:** `apps/aegis-2.4.0-rc1/src/App.tsx`
- **Implemented Controls:**
  - Real Tauri IPC (`__TAURI_INTERNALS__.invoke`) for `screen_capture_and_ocr`, `screen_find`, `screen_highlight_errors`, and `screen_highlight_clear`.
  - Search/ask input for OCR `Find` queries (Enter key or `Find` button).
  - Real-time highlight list displaying `label`, `region_type`, and grounded `evidence`.
  - Honest status indicators: `vision: provider_not_configured`, `OCR: available`, `Highlights: <count>`, and `Audit VALID/BROKEN`.
- **Classification:** Implemented, Built, Frontend Unit-Tested (`npm test` 20/20 pass).
