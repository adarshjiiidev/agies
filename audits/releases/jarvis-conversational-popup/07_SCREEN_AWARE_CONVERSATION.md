# 07 — Screen-Aware Conversation

- **Flow:** User asks about screen -> `ConversationEngine` returns `action: "request_capture"` if no `screenContext` -> popup invokes `screen_capture_and_ocr(consent: true, interactive: true)` -> re-invokes `converse` with grounded OCR `regions` -> highlights matching regions via `write_overlay_state` -> displays grounded explanation + evidence.
- **Provider Policy:** Semantic vision remains `provider_not_configured` (Gemini disabled by eligibility policy); OCR-grounded search, error detection, and coordinate highlights work honestly without fabricating vision reasoning.
