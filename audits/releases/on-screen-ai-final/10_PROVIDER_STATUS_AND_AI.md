# 10 — Provider Status and AI

- **Gateway:** `apps/api/cloud_ai_gateway.py` (`LOCAL_INFERENCE_ENABLED=False`, `AUTO_DOWNLOAD_MODELS=False`, `GEMINI_ELIGIBILITY_ENV`)
- **Current Status:** `NOT_CONFIGURED` (`provider_not_configured` / `provider_unavailable_due_to_eligibility`).
- **Behavior:** Gemini remains disabled; no local models or downloads; no fabricated semantic answers. All OCR-grounded capabilities (capture, OCR, `Find`, `Errors`, coordinate-grounded highlights, clear) function honestly without a cloud provider.
