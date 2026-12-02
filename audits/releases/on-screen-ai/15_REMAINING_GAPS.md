# 15 — Remaining Gaps

1. **Semantic Vision Provider (`NOT_CONFIGURED`):** Gemini remains disabled by eligibility policy and `LOCAL_INFERENCE_ENABLED=false`; semantic visual reasoning returns `provider_not_configured` with genuine OCR-grounded fallback.
2. **Physical Click-Through & Multi-App Highlight Acceptance (`MANUAL_VERIFICATION_REQUIRED`):** Quickshell `aegis-jarvis-overlay` and `aegis-highlight-layer` are verified mapped in `hyprctl layers -j`, but human pointer click-through and interactive portal dialog confirmation require manual user verification.
3. **Speech Recognition / TTS (`NOT_CONFIGURED`):** PipeWire capture/playback is operational; cloud STT/TTS providers are not configured (`speech_provider_not_configured`).
4. **Wayland Pointer/Keyboard Automation (`BLOCKED`):** `os.click` and `os.type` remain blocked on Wayland (`unsupported_on_current_compositor`).
