# AEGIS Local-First Privacy Model (`docs/privacy-model.md`)

1. **Loopback-Default API**: The unified server defaults to local operation with zero silent telemetry (`telemetry: false` is fixed and cannot be overridden).
2. **Data Classification Tiers (`P0`, `P1`, `P2`)**:
   - **`P0` (Strictly Local)**: Private vault notes (`_raw`, `_context`), personal facts, credentials, and local security findings. Blocked from external cloud model providers by the L3 Model Router.
   - **`P1` (Consent-Gated Egress)**: Project code or research queries that may only route to configured remote providers (`Gemini`, `Claude`, `OpenAI`, `OpenRouter`) when explicit per-request egress consent (`consentEgress: true`) is granted.
   - **`P2` (Public/Non-Sensitive)**: General documentation or public web queries.
3. **Sensor & Capture Consent**: Microphone (`Voice`) and screen/camera (`Vision`) default to `OFF` / `HARD_OFF`. Enabling capture displays an active indicator in both the Jarvis header and the Ryoku Quickshell bar plugin, with an instant Emergency Stop control.
