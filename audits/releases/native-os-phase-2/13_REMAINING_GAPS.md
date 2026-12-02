# 13 — Remaining Gaps (Phase II)

1. **Speech & Vision Cloud Providers (`Not Configured`):** Local LLM/STT/TTS inference remains disabled by policy and Gemini remains disabled pending eligibility verification (`speech_provider_not_configured`, `provider_not_configured`).
2. **Overlay Physical Click-Through (`Manual Verification Required`):** Quickshell overlay service remains disabled until the user completes the physical click-through test (`apps/overlay/tests/clickthrough-manual-test.md`).
3. **Interactive Portal Screenshot Dialog (`Manual Verification Required`):** DBus `org.freedesktop.portal.Screenshot` interface is verified reachable, while clicking through the interactive compositor portal prompt requires human confirmation.
4. **Wayland Pointer/Keyboard Injection (`Blocked / Not Supported`):** `os.click` and `os.type` remain blocked on Wayland; visual guidance (`visual_guide`) is provided as the safe alternative.
5. **External Third-Party MCP Servers (`Disabled by Default`):** Only the governed local stdio supervisor (`McpSupervisor`) is implemented and tested against a deterministic fixture server; external servers require explicit allowlist registration.
