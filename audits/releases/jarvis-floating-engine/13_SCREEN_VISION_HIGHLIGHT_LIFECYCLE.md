# 13 — Screen Vision & Highlight Lifecycle

## 1. Presence & Overlay Coordination
- `screen_capture_and_ocr` transitions `PresenceManager` to `SidekickPresence::ScreenAnalyzing` on start, and back to `Idle` on completion or portal error.
- `screen_intel::write_overlay_state` writes `/tmp/opencode/aegis-overlay-state.json` for `HighlightLayer.qml`.
- `--ctl screen` shows `"compact"` and emits `"ctl-action": {"action": "screen"}`.
- `--ctl clear` invokes `screen_highlight_clear` (clearing `/tmp/opencode/aegis-overlay-state.json`) and resets presence to `Idle`.
- External Vision provider remains `NOT_CONFIGURED`; OCR-grounded local fallback is active and tested.
