# 14 — Conversation Integration

## 1. End-to-End Screen & Free-Tier Model Flow
- `App.tsx` listens for `"screen-selection-captured"` events emitted by `screen_submit_selection`, displaying the captured monitor, dimensions, OCR region count, and `capture_id` in the compact conversation popup.
- `App.tsx` routes `converse` with `externalOk: true, providerId: 'gemini', model: 'gemini-3.5-flash-lite'`.
- `sidecar/conversation.mjs` connects to Google Gemini `v1beta/models/gemini-3.5-flash-lite:generateContent` (via `node:https` `family: 4` with `GEMINI_API_KEY` loaded from `~/.config/aegis/companion.env` `0600`) when authorized, and passes redacted OCR screen context for screen-aware questions.
- `apps/api/aegis_api/providers.py` `_call_gemini` was also updated from `/v1beta/interactions` to `/v1beta/models/{chosen}:generateContent`.
