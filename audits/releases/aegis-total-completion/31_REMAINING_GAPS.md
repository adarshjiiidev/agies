# 31 — Remaining Gaps

1. **AI Providers (`NOT_CONFIGURED`):** `language_model`, `vision`, `speech_to_text`, and `text_to_speech` remain unconfigured (Gemini disabled by eligibility policy; `LOCAL_INFERENCE_ENABLED=false`; no `espeak-ng`/`whisper` installed).
2. **Live `.aegis/aegis.db` `memories_fts` Schema Mismatch (`PARTIAL`):** `POST /api/v1/memory` on the live `8770` instance fails with `sqlite3.OperationalError: no such column: mid` in `memories_fts` (an explicit non-destructive FTS migration on `.aegis/aegis.db` is needed when `8770` maintenance is authorized).
3. **Physical Keyboard & Pointer Verification (`MANUAL_VERIFICATION_REQUIRED`):** Physical `ALT+SPACE`, `CTRL+ALT+SPACE` hold-to-talk, interactive portal dialog, and pointer click-through on `HighlightLayer.qml`.
