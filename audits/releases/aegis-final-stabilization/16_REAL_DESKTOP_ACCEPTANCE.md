# 16 — Real Desktop Acceptance

- **Live `8770` Memory Repair & Full Lifecycle:** `POST /api/v1/memory` -> `GET /api/v1/memory` -> `approve` -> `GET /api/v1/memory/context` -> `correct` -> `DELETE` all passed (`200 OK`).
- **Live `8770` Chat API Persistent Session:** `ConversationEngine` created persistent `session_id: 075fbbfa36a84f48a07ecb261263e683`, reused it across follow-up turns, and returned truthful `not_configured` (`no enabled provider configured; local-only default; nothing to route to`).
- **Live Companion (`PID 94549`, sidecar `PID 94587`):** `--ctl status` returned `{"compact_visible":false,"main_visible":true,"ok":true,"pid":94549,"recording":false}`.
- **Manual Physical Items (`MANUAL_VERIFICATION_REQUIRED`):** Physical `Alt+Space` / `Ctrl+Alt+Space` keypress across browser/terminal/editor, interactive portal dialog click, and pointer click-through on `HighlightLayer.qml`.
