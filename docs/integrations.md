# Integrations
- **Providers**: local + remote + gateway (OpenAI-compatible); registry; health; model discovery; capability metadata; routing; retry/fallback hook; usage/error accounting; secrets server-side. Local-only default. **Prowl** optional gateway adapter behind policy. 
- **PentAGI**: `/api/v1/pentagi` authenticated; engagement scope/authorization/budgets; no raw docker; separate store. 
- **Ryoku**: plugin + desktop + systemd; **Rashin** optional; no auto-disable. See `integrations/ryoku/OWNERSHIP.md`. 
- **Jarvis**: vendored UI + AEGIS bridge. 
- **Temp second brain**: folded into AEGIS memory. 
Unconfigured → `NOT_CONFIGURED`/`UNAVAILABLE`/`BLOCKED`.
