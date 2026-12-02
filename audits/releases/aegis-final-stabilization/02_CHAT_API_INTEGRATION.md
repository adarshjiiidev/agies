# 02 — Chat API Integration

- **Sources:** `apps/api/aegis_api/routers/chat.py`, `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/second_brain.mjs`, `conversation.mjs`, `aegis-sidecar.mjs`, `main.rs`
- **Integration:**
  - `httpJson` in `aegis-sidecar.mjs` preserves structured FastAPI error payloads (`status`, `body.detail`).
  - `SecondBrainAdapter.sendChatMessage`, `listChatSessions`, and `getChatMessages` call `/api/v1/chat/message`, `/api/v1/chat/sessions`, and `/api/v1/chat/sessions/{sid}/messages` using the `0600` `admin.token`.
  - `ConversationEngine` maintains a persistent `this.sessionId` across turns and routes general natural-language queries through `/api/v1/chat/message`.
- **Live `8770` Verification:** Turn 1 created persistent `session_id: 075fbbfa36a84f48a07ecb261263e683` and returned truthful `PROVIDER_UNAVAILABLE` (`not_configured`: `no enabled provider configured; local-only default; nothing to route to`); Turn 2 reused the exact same `session_id`.
