# 15 — Final Status

| Capability | Status |
| --- | --- |
| Floating Jarvis Conversational Popup (`?surface=compact`) | Implemented, Built, Installed, Running (`460x420`, `always_on_top`) |
| `ALT+SPACE` Toggle & `CTRL+ALT+SPACE` Hold-to-Talk | Registered in `hyprctl binds -j`, `--ctl` live-tested |
| PipeWire Audio Capture, Playback & Real RMS Metering | Implemented, Built, Live-tested (`35,488` B WAV) |
| Unified Conversation Engine & Follow-up Context | Implemented, Automated-tested (`conversation.test.mjs`) |
| Speech-to-Text (`STT`) & Speech Synthesis (`TTS`) | `NOT_CONFIGURED` (`speech_provider_not_configured`) |
| Semantic Vision & LLM Reasoning | `NOT_CONFIGURED` (`provider_not_configured`, Gemini disabled by policy) |
| Screen Capture, OCR, Grounding & Highlight Layer | Implemented, Built, Automated-tested; interactive portal & click-through `MANUAL_VERIFICATION_REQUIRED` |
| Regression Suites | 30 Rust + 6 Node + 20 Frontend + 61 FastAPI tests pass |
| Protected Services (`8765`, `8770`) | Untouched & Active |
