# Jarvis Complete UI Inventory (`adarshjiiidev/jarvis.git` @ `7b55cf5`)

## 1. Entry Points & Showcase Surfaces

| Surface ID | Path | Purpose | Primary Assets & Scripts |
| :--- | :--- | :--- | :--- |
| **Root Launcher Shell** | `/index.html` | Multi-view top switcher & live preview frame | `server.ts`, `server-logic.mjs` |
| **Control Panel (Primary UI)** | `/showcase/panel/index.html` | Complete 11-page assistant & system control interface | `panel.css`, `onboarding.css`, `core.js`, `jarvis.js`, `people.js`, `10-dither.js`, `panel.js`, `whatsnew.json` |
| **Interactive Setup Guide** | `/showcase/onboarding/index.html` | Step-by-step onboarding wizard with live dither-matrix Sidekick | `onboarding.css`, `onboarding.js`, `fonts/{doto,martian-mono,readex-pro-arabic}.woff2` |
| **Desktop Companion Overlay** | `/showcase/desktop.html` | Roaming desktop Sidekick with Ask Bar, Trail cards, Research Panel, Sidebar, and Notch | `core.js`, `jarvis.js`, `people.js`, `10-dither.js`, `sfx.js`, `glass.js`, `markdown.js`, `agent*.js`, `ask-bar.js`, `sidebar.js`, `notch.js` |
| **Presentation Deck** | `/slides/index.html` | Gemini Live Voice Agents interactive slide deck | `slides/index.html`, `slides/order.js` |

---

## 2. Exhaustive Control Panel Route & Page Inventory (`showcase/panel/`)

### Header (`header.head`)
- **Live Dither-Matrix Avatar Canvas (`canvas#avatar`)**: Renders the active character look (`jarvis`, `glayos`, `ultren`, `sarah`, `adrian`, `rita`) at 60fps using Bayer dither matrix shader (`10-dither.js`), reacting to hover, click, mood, and look changes.
- **Identity & Status Strip (`.who`)**:
  - Status LED (`span#led`): `.on` (ready), `.busy` (thinking/acting), `.bad` (needs model/offline).
  - Assistant Name (`h1#title`): Dynamic based on selected look (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`).
  - Version Tag (`span#ver`): Current version string (e.g., `v0.9.0` / `AEGIS v2.4`).
  - In-App Update Action (`button#head-update`): `Check for updates` / `Update to vX.Y.Z` / `Checking…`.
  - Two-Step Armed Quit Control (`button#head-quit`): First press arms (`Confirm` for 4s), second press executes `quit`.
- **Subtitle & Speech Bubble (`p#by`, `p#saying`, `p#now`)**: Displays active model/status (`Thinking · Claude Sonnet 5`, `Ready · Local Ollama`) and live character quips.

### Left Navigation Sidebar (`nav.side > ul.nav`)
11 top-level navigation items (`button.px.navi[data-page]`):
1. **Home (`#nav-home` → `#pane-home`)**
   - **Focus Mode Group**: When focus block is active, shows blocked distractions countdown and `End` action.
   - **Recent Activity Group**: Paged list (`pagebox[data-pager="recent"]`) of recent actions (`did`, `ask`, `bad`) with relative timestamps (`just now`, `5m ago`) and session request/token usage counter (`14 requests · 31,240 tokens`), plus two-step armed `Clear` button.
2. **Memory (`#nav-memory` → `#pane-memory`)**
   - **Sub-tabs (`role="tablist"`)**:
     - `What I remember` (`tab-facts`): Live search input (`input#find-facts`), paged memory facts list, per-item two-step armed pixel `X` (`Forget`), and footer two-step armed `Forget everything` (`Forget all N`).
     - `Commitments` (`tab-commits`): Paged reminders/commitments with due times and `.late` overdue indicators, per-item pixel `tick` (`Done`) and pixel `X` (`Drop`), plus open count footer.
   - **Header Action**: `Get to know me` (`act('intro', true)`) to trigger interactive interview.
3. **Abilities (`#nav-abilities` → `#pane-abilities`)**
   - **Sub-tabs (`role="tablist"`)**:
     - `Skills` (`tab-skills`): Learned SOPs/how-tos (`name`, `description`), `View` button, and two-step armed `Remove` button.
     - `Connections` (`tab-connections`): MCP server connections (`linear`, `notion`, `everything`, `files`) with status LED, tool count (`Connected · 23 tools`, `Needs sign-in`, `Not working`), `Sign in` link, two-step armed `Remove`, enable/disable switch (`role="switch"`), and footer `Connect an app` CTA.
     - `Routines` (`tab-routines`): Morning brief toggle + Todoist integration toggle; Focus Guard distraction list editor (`YouTube, Reddit, X, Steam, Netflix`) with `Reset`; Scheduled Jobs list (`Run now`, `Pause`/`Resume`, two-step armed `Remove`).
4. **Model (`#nav-model` → `#pane-model`)**
   - **Sub-tabs (`role="tablist"`)**:
     - `Default` (`tab-default`): Primary model `<select>` grouped by connected providers (`optgroup`), dynamic `Effort` range slider (`Off`, `Low`, `Medium`, `High`, `Extra`, `Max`, `Ultra`), `Lite mode` switch, and Paged Accounts & Local Servers list (`Gemini`, `Claude`, `ChatGPT`, `OpenRouter`, `Groq`, `Kimi`, `Xiaomi`, `Ollama`, `LM Studio`, plus expandable `Another server` OpenAI-compatible form with name, URL, optional API key, and `Its models can see images` switch).
     - `Hybrid` (`tab-hybrid`): Enable hybrid routing switch + per-job model overrides (`Coding and commands`, `Computer use`, `Web research`, `Drawing`, `Background agents`) with per-slot Effort sliders.
     - `Fallbacks` (`tab-fallbacks`): Enable automatic rate-limit failover switch, rate-limited provider banner, and `Backup 1` / `Backup 2` model selectors with Effort sliders.
     - `Subagents` (`tab-subagents`): Enable subagent crew switch, delegation mode radio (`Automatic` vs `Only when asked`), and specialist crew cards (`Scout` — Web research, `Builder` — Code, pages and scripts, `Writer` — Documents, slides and copy).
5. **Appearance (`#nav-appearance` → `#pane-appearance`)**
   - **Sub-tabs (`role="tablist"`)**:
     - `Look` (`tab-look`): 6 interactive live canvas character tiles (`JARVIS`, `GlayOS`, `Ultren`, `Sarah`, `Adrian`, `Rita X`) that wave on hover/focus and cheer (`hype`) when selected.
     - `Size` (`tab-size`): Radio chord picker (`Default`, `Small`, `Cursor`).
6. **Speaking (`#nav-speaking` → `#pane-speaking`)**
   - **Voice Mode**: Radio chord picker (`Classic` vs `Live` hands-free Gemini Live call).
   - **Spoken Replies**: Radio chord picker (`Text only` vs `Voice and text`).
   - **Voice Provider**: Radio chord picker (`Fish Audio`, `Gemini`, `VoiceStudio` local TTS).
   - **Provider-Specific Controls**: VoiceStudio local health checker (`Check again`), engine status (`OmniVoice`, `CosyVoice`), voice selector, speaking length (`Short summary` vs `Everything`), Gemini 30-voice picker (`Zephyr`, `Puck`, `Charon`, `Kore`), Fish Audio model picker (`Drama 3`, `S2.1 Pro`), and inline masked API key forms.
7. **Listening (`#nav-listening` → `#pane-listening`)**
   - **Sub-tabs (`role="tablist"`)**:
     - `Talking` (`tab-talking`): Talk shortcut hint, `Listen after I finish speaking` switch, `Listen after every reply` switch, listen duration picker (`3s`, `5s`, `8s`, `10s`, `15s`), `Mute other audio while talking` switch, and Speech recognition language picker (`Auto`, `English`, `Spanish`, `French`, `German`, `Japanese`, `Arabic`, `Hebrew`, etc.).
     - `Microphone` (`tab-mic`): Input device radio selector (`Automatic (System Default)`, plus detected hardware mics).
     - `Wake word` (`tab-wake`): Local Parakeet/ONNX wake-word toggle, custom wake name input (`Jarvis` / `Aegis`), and model download progress indicator.
8. **Shortcuts (`#nav-shortcuts` → `#pane-shortcuts`)**
   - **Hold to talk**: Modifier pair chord selector (`Control+Option`, `Option+Command`, `Control+Command`, `Control+Shift`, `Option+Shift`).
   - **Type a request**: Write shortcut chord selector.
   - **Global Hotkeys**: Readout/binding rows for `Summon`, `Snap a region`, and `Open panel`.
9. **General (`#nav-general` → `#pane-general`)**
   - **Core Permissions & Behavior**:
     - `Sound effects` toggle.
     - `Where I appear` chord picker (`Beside the cursor`, `Capsule`, `Notch`).
     - `Game mode` toggle.
     - `Allow file edits and commands` toggle (governed by AEGIS L5 Policy in unified build).
     - `Skip Allow prompts` toggle (gated behind L5 policy boundary; blocked steps always remain blocked).
     - `Learn skills` toggle.
     - `Open at login` toggle.
     - `Sync memory` folder configuration (`Set up`, `Stop`, `Sync anyway`).
   - **Help & Diagnostics**: `Setup guide`, `Show logs`, `Save diagnostics`, `Copy last error`.
10. **Second brain (`#nav-secondbrain` → `#pane-secondbrain`)**
    - **Vault Status**: Active vault path (`In use`), detected folders (`raw`, `context (wiki)`, `projects`, `skills`), `Clear` action.
    - **Mode Picker**: `Use an existing folder` vs `Create a new one` (with parent folder picker & vault name input).
    - **6 Mapped PARA/Knowledge Locations (`SB_LOCS`)**:
      1. `root` (`Root` — `AGENTS.md` rules)
      2. `raw` (`Raw evidence` — `_raw`, immutable read-only proof)
      3. `context` (`Context (wiki)` — `_context`, summarised memory)
      4. `research` (`Research` — `_research`, write-ups)
      5. `projects` (`Projects` — `projects`, self-contained workspaces)
      6. `agents` (`Agents folder` — `.agents`, shared `skills/`)
    - **Footer Action**: Validated `Save` / `Create` button.
11. **What's new (`#nav-whatsnew` → `#pane-whatsnew`)**
    - Paged changelog feed loaded from `whatsnew.json` with version badges, `New`/`Improved`/`Fixed`/`Removed` category tags, and highlighted `.fresh` entries.
