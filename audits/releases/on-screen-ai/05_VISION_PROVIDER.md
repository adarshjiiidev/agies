# 05 — Vision Provider & Cloud AI Gateway Integration

- **Gateway:** `apps/api/cloud_ai_gateway.py` (`CloudAIGateway`, `LOCAL_INFERENCE_ENABLED=False`, `AUTO_DOWNLOAD_MODELS=False`, `GEMINI_ELIGIBILITY_ENV`)
- **Sidecar Adapter:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/screen_vision.mjs`
- **Current Policy & State:**
  - Gemini remains **disabled** (`provider_unavailable_due_to_eligibility`).
  - Local LLM / vision inference remains **disabled**.
  - No API keys are stored in frontend, Rust, QML, or service files.
- **Honest Behavior (`analyzeScreenWithOcrFallback`):**
  - Reports `semantic_vision_available: false`, `provider_status: "provider_not_configured"`.
  - Provides genuine OCR-grounded matching (`find`, `highlight_error`, prioritized `heading`/`error`/`warning` candidates) instead of fabricating AI explanations.
- **Classification:** `NOT_CONFIGURED` for cloud semantic vision; `PASS_TESTED_NOT_PHYSICALLY_VERIFIED` for OCR-grounded fallback and provider-status honesty.
