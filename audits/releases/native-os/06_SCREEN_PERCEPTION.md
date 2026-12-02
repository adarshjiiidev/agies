# 06 — Screen Perception & Privacy

- **Implementation:** `os_screen_capture` (`main.rs`) -> `native::capture_screen(consent: bool, monitor: &str)` (`native.rs`).
- **Consent Gate:** `capture_screen(false, ...)` immediately returns `Err("explicit consent required before screen capture")`; verified by unit test `native::tests::capture_requires_consent`.
- **Ephemeral Storage:** Captures via allowlisted `grim -o <monitor> <path>` into `/tmp/opencode/aegis-captures` created with `0700` permissions.
- **Audit Redaction:** `audit_native("native.screen.capture_request", ...)` records only `consent` and `monitor` with `"content_logged": false`; image bytes are never logged.
- **Provider Unavailable Behavior:** Cloud vision / Gemini remains disabled pending eligibility verification (`provider_not_configured: true`); the UI displays `provider_not_configured` honestly instead of fabricating explanations.
- **Remaining Gap:** XDG Desktop Portal Screenshot/ScreenCast session-handle integration and automated pixel/OCR redaction before external upload are not yet wired for Wayland portal-only environments without `grim`.
