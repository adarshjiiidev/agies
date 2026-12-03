# 13 — Screen & Mic Integration

- **Mic:** PipeWire capture via `audio_start_capture` / `audio_stop_capture` / `audio_cleanup_capture` with live RMS meter; STT/TTS remain `speech_provider_not_configured` (never fabricated).
- **Screen:** Consented portal screenshot + Tesseract OCR + secret redaction (`screen_capture_and_ocr`) and closed-loop selection (`screen_submit_selection`), wired into `LiveScreenLayer.qml` and `App.tsx` (`"screen-selection-captured"`).
