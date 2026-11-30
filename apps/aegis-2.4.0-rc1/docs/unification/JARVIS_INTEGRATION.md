# Jarvis Primary Frontend & Interaction Subsystem Integration

## 1. Complete Jarvis UI Adoption
The unified AEGIS platform adopts the complete Jarvis frontend (`adarshjiiidev/jarvis.git` @ `7b55cf5`) as its primary user experience:
1. **All 11 Jarvis Control Panel Pages & Sub-tabs**:
   - `Home` (Focus Guard countdown, Recent activity log with session token/request usage, armed `Clear`)
   - `Memory` (`What I remember` with live search & armed `Forget` / `Forget everything`, `Commitments` with overdue flags & `Done`/`Drop`, plus `Get to know me`)
   - `Abilities` (`Skills` learned SOPs, `Connections` MCP servers with tool counts & switches, `Routines` Morning brief, Focus distraction list, and Scheduled jobs)
   - `Model` (`Default` model selector + `Effort` slider `Off`..`Ultra` + `Lite mode` + Accounts & Local servers + `Add server` OpenAI-compatible form; `Hybrid` per-job routing; `Fallbacks` 1 & 2; `Subagents` crew `Scout`, `Builder`, `Writer`)
   - `Appearance` (`Look` 6 live 60fps ordered-dither character tiles: `JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`; `Size`: `Default`, `Small`, `Cursor`)
   - `Speaking` (`Voice mode`: `Classic` vs `Live`; `Spoken replies`: `Text only` vs `Voice and text`; `Voice provider`: `Fish Audio`, `Gemini`, `VoiceStudio` local TTS with live health check & voice selector)
   - `Listening` (`Talking` push-to-talk & auto-listen duration/language; `Microphone` device selector; `Wake word` Parakeet toggle & custom wake name)
   - `Shortcuts` (`Hold to talk`, `Type a request`, `Summon`, `Snap a region`, `Open panel`)
   - `General` (`Sound effects`, `Where I appear`: `Beside the cursor`/`Capsule`/`Notch`, `Game mode`, `Allow file edits and commands` [L5-governed], `Skip Allow prompts` [L5-gated], `Learn skills`, `Open at login`, `Sync memory`, `Help & Diagnostics`)
   - `Second brain` (PARA vault mapper for `Root`, `Raw evidence` [`_raw` immutable], `Context (wiki)`, `Research`, `Projects`, `Agents folder`)
   - `What's new` (Versioned release feed from `whatsnew.json`)
2. **Native Showcase Surfaces Preserved at `/showcase/*`**:
   - `/showcase/panel/index.html`
   - `/showcase/onboarding/index.html`
   - `/showcase/desktop.html`
   - All wired to the canonical AEGIS backend state via `/api/aegis/jarvis/*`.

## 2. Governance & Privacy Boundaries for Jarvis Interactions
- **No Second Brain / Memory Split**: Jarvis Facts, Commitments, and Second Brain folder maps persist directly inside AEGIS L4 Memory with provenance and SHA-256 audit events.
- **No Permission Bypass**: Enabling `Allow file edits and commands` in Jarvis General settings updates the AEGIS L5 policy profile, while high-risk mutations, security lab runs, and protected paths still require explicit L5 single-use approval leases.
- **Voice Safety**: Voice input creates standard AEGIS intents; voice biometrics are never treated as authentication, and private audio is never stored indefinitely.
