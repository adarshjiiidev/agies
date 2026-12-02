# 08 — Follow-Up Context

- **Implementation:** `ConversationEngine.screenContext` stores `capture_id`, `captured_at_ms`, `regions`, and `last_targets`.
- **Supported Follow-ups:** `"What about the second one?"`, `"Highlight that"`, `"Point to it"` resolve against `last_targets` with exact `capture_id` and `source_region_ids`.
- **Staleness:** `screen_intel::is_session_stale` invalidates captures after `120_000 ms` or monitor geometry changes.
