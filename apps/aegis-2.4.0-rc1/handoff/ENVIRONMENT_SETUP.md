# Phase 04 — AEGIS Environment & Credential Setup Guide (Target B: Ryoku Linux)

## 1. Port & Process Isolation
- **Pre-existing service on `127.0.0.1:8765`:** Strictly protected and untouched.
- **AEGIS Core & Jarvis UI Port on Ryoku:** `127.0.0.1:8770` (configured in `.env.production.example` and `packaging/systemd/aegis-core.service`).

## 2. Configuring Environment Variables
Copy `.env.production.example` to `.env` inside `/home/adarshjii/Projects/agies` (never commit `.env` to git):

```bash
cp .env.production.example .env
chmod 600 .env
```

## 3. Rotating and Entering the Gemini API Key Safely
- **Never** reuse any API key that ever appeared in chat history.
- Create a fresh rotated API key in Google AI Studio / Google Cloud Console.
- Store it exclusively in your local OS keyring (`secret-tool store --label="AEGIS Gemini Key" service aegis account gemini`) or local `chmod 600 .env` on Ryoku Linux.
- By default, AEGIS runs in **P0 Local-Only Mode** (`AEGIS_LOCAL_ONLY_MODE=true`). External provider calls remain blocked until you explicitly enable the provider and grant P1 external egress consent.
