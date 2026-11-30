# AEGIS Google Gemini Interactions API Setup & Governance Guide

## Overview
AEGIS integrates the **Google Gemini Interactions API** (`ai.interactions.create` via `@google/genai`) on the server side (`server.ts`) under AEGIS L3 privacy routing and L5 SHA-256 audit governance.

## Server-Side Environment Configuration
- The Gemini API key is read exclusively on the server from `process.env.GEMINI_API_KEY`.
- Per security and platform guidelines, **no API key input fields are rendered in the frontend UI**.
- Check live status via CLI:
  ```bash
  ./bin/aegis gemini status
  ./bin/aegis gemini test
  ```

## Supported Models
1. `gemini-4-hydrogen` — Gemini 4 Flash (Default Interactions API model, Free & Paid Tier supported)
2. `gemini-3.1-flash-lite` — Gemini 3.1 Flash Lite (High-throughput, low-latency Interactions API model)
3. `gemini-3.8-flash-lite-tts` — Gemini 3.8 Flash Lite TTS

## AEGIS L3 Privacy Enforcement
- **`P0` (Strict Local-Only)**: Blocks external cloud calls to Gemini with a signed L5 `DENIED` audit event.
- **`P1` (Opt-In Cloud)**: Allows Gemini Interactions API streaming (`POST /api/aegis/gemini/stream`) with operator-selected context bundle pills. When `GEMINI_API_KEY` is not set in the server environment, AEGIS gracefully falls back to the local P0 responder while logging a truthful diagnostic.
