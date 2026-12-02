# 03 — Unified Conversation Engine

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/conversation.mjs` (`ConversationEngine`)
- **Sidecar Methods:** `converse`, `converse.history`, `converse.clear` (allowlisted in `main.rs` `sidecar_call` and `aegis-sidecar.mjs`).
- **Behavior:**
  - Single engine for typed text, voice transcripts, and screen-aware queries (`What am I looking at?`, `Highlight the error`, `Find ...`, `Clear`).
  - Maintains bounded `MAX_TURNS = 40` history and `screenContext` (`capture_id`, `regions`, `last_targets`).
  - Handles follow-ups (`"What about the second one?"`, `"Highlight that"`, `"Point to it"`) against `screenContext.last_targets`.
  - Reports honest `PROVIDER_UNAVAILABLE` (`provider_not_configured`) when no LLM/vision provider is configured; never fabricates AI answers.
- **Tests:** `conversation.test.mjs` passed (2/2 suites).
