# Phase 06 — API Release Audit

- **Fake "Connected" Routes:** `0` — External integrations (Gemini API, local Ollama/llama.cpp, Docker/Podman PentAGI workers, physical USB microcontrollers) report truthful configuration and availability status (`configured: false` / `SIMULATED_ONLY_NOT_PHYSICAL` / `DOCKER_INSIDE: false`).
- **Policy Enforcement:** Every state-mutating route records an immutable SHA-256 hash-chained entry in the L5 audit log (`GET /api/aegis/audit/verify`).
- **Release & Export Endpoints Added:**
  - `GET /api/aegis/release/manifest` — Returns the live SHA-256 export manifest, file count, archive hash, and two-target acceptance matrix.
  - `GET /api/aegis/release/download-zip` — Streams the verified `AEGIS_EXPORT.zip` source handoff archive directly to the user's browser or CLI.
