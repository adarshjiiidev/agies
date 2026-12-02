# 07 — Conversation Engine

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/conversation.mjs` (`ConversationEngine`)
- **Capabilities:** Single unified orchestration layer for typed input, voice transcripts, screen-aware requests (`request_capture`, `Find`, `Errors`, `Clear`), follow-up context (`"What about the second one?"`, `"Highlight that"`), and governed memory/project queries.
- **Bounded History:** `MAX_TURNS = 40` in-session + durable memory in FastAPI `/api/v1/memory`.
- **Status:** `PASS_AUTOMATED_TESTED` (`conversation.test.mjs`, `second_brain.test.mjs`).
