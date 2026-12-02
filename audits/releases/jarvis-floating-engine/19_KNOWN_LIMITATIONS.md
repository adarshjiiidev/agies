# 19 — Known Limitations & Honest Disclosures

1. **External AI / Vision / STT / TTS Providers (`NOT_CONFIGURED`):**
   - No cloud API keys or local inference runtime are enabled (`LOCAL_INFERENCE_ENABLED=false`).
   - Screen OCR and conversation fallback operate honestly with `provider_not_configured` disclosures.
2. **Physical Desktop Verification (`MANUAL_VERIFICATION_REQUIRED`):**
   - Programmatic `--ctl` socket commands and Quickshell `Configuration Loaded` were verified, but physical `Alt+Space` / `Ctrl+Alt+Space` keypresses and physical pointer click-through over `SidekickPresence.qml` / `HighlightLayer.qml` require human verification on the live desktop.
3. **Unused Helper Warning:**
   - `PresenceManager::try_auto_hide` is unit-tested in `presence::tests` and ready for idle-timer wiring, emitting a Rust `dead_code` warning in release binary compilation.
