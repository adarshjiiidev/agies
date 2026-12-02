# 15 — Remaining Gaps (Honest Disclosure)

1. **AI Provider Disabled:** `LOCAL_INFERENCE_ENABLED=false`, `AUTO_DOWNLOAD_MODELS=false`, and Gemini remains disabled pending eligibility verification (`provider_not_configured: true`).
2. **Voice Pipeline:** No local STT/TTS models are installed; PipeWire push-to-talk capture and cloud STT/TTS adapter wiring are not yet implemented.
3. **Screen Perception:** `grim` capture with `consent` gating works on Wayland/Hyprland, but XDG Desktop Portal Screenshot/ScreenCast session-handle integration and automated pixel/OCR secret redaction before external upload are not yet implemented.
4. **Computer Control (`HANDS_OFF`):** `os.click` and `os.type` remain `blocked` (`not-implemented`) on Wayland; no `uinput` or XTest injection is installed.
5. **Quickshell Overlay:** QML passes Qt6 `qmllint`, but physical click-through verification (`apps/overlay/tests/clickthrough-manual-test.md`) requires manual interactive testing by the user, so the overlay service remains inactive.
6. **External MCP Servers:** Dynamic third-party MCP server spawning is not enabled; only the governed FastAPI tool catalog is exposed.
