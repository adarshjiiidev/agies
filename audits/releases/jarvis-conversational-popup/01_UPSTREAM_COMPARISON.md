# 01 — Upstream Jarvis Comparison (`EricTechPro/jarvis@af7465f`)

- **Upstream Checkout:** `/home/adarshjii/Projects/jarvis-upstream` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`, AGPL-3.0-only)
- **Relevant Upstream Modules:** `showcase/panel/index.html`, `panel.js`, `panel.css`, `showcase/tauri/sidecar/live.mjs`, `livebrain.mjs`, `livecall.mjs`, `gemini.mjs`, `speaker.mjs`, `brain.mjs`.
- **Key Interaction Patterns Adapted:**
  - Single floating conversational popup with central Jarvis dither orb, real-time state indicator (`IDLE`, `LISTENING`, `TRANSCRIBING`, `CAPTURING_SCREEN`, `OCR_PROCESSING`, `VISION_ANALYSIS`, `THINKING`, `TOOL_REQUEST`, `SPEAKING`, `INTERRUPTED`, `ERROR`, `PROVIDER_UNAVAILABLE`), message stream, and unified text + push-to-talk + screen input.
  - Hold-to-talk key-down (`ptt-start`) / key-release (`ptt-stop`) + interruption (`interrupt`) via compositor binding (`CTRL + ALT + space` in Hyprland `user.lua`) and popup mic button.
  - Spoken response interruption when starting a new turn, pressing Stop, or pressing Escape.
- **AEGIS Governance Preserved:** FastAPI (`127.0.0.1:8770`) remains sole authority; `127.0.0.1:8765` untouched; no local LLM/STT downloads; Gemini remains disabled under eligibility policy.
