# JARVIS_UI_UNIFICATION — AEGIS 2.4.1

## Result
AEGIS frontend is now a **Jarvis-shaped shell**, not an unrelated generic dashboard. `apps/aegis-2.4.0-rc1/src/App.tsx` uses the shared `.j-shell / .j-topbar / .j-body / .j-side / .j-main / .j-navi / .j-frame` design system; the original 14 workspaces are preserved as Jarvis-nav pages inside it. No original Jarvis component files (`showcase/jarvis/*`, `showcase/onboarding/*`, `showcase/panel/*`, `slides/*`) were replaced or deleted; one additive stylesheet link was added to `apps/desktop/ui/index.html`.

## Shared design-system source of truth
- Canonical tokens: **`apps/desktop/ui/jarvis-tokens.json`** (colors, Doto/Martian Mono typography, spacing, motion, states) derived from the original Jarvis `onboarding.css` + `panel.css`.
- Web CSS: **`apps/desktop/ui/jarvis-design.css`** — served by the FastAPI authority at `/jarvis-design.css` (HTTP 200) and imported by the React app at build time.
- Native QML mirror: **`apps/overlay/src/JarvisTheme.qml`** — same token values; no Qt WebEngine/WebView is installed (`find /usr/lib/qt/qml` + `pacman -Q | grep webengine` → none), so a native QML surface is the correct supported architecture, sharing tokens + API contract rather than embedding a second WebView/frontend.

## Visual component inventory → AEGIS role (preserved originals)
| Original Jarvis component | AEGIS role |
|---|---|
| `core.js` (spring/Mover/ordered dither engine) | motion + presence engine behind the AEGIS orb/avatar |
| `jarvis.js` (LED globe HUD look) | overlay orb + influence for `JarvisDitherAvatar` |
| `10-dither.js`, `ink.js`, `ink3d.js`, `pen.js` | ordered-dither/ink visual language in cards and avatar |
| `glass.js` | `.j-card/.j-frame` glass/pixel-frame treatment |
| `sidebar.js` | `.j-side/.j-nav/.j-navi` AEGIS workspace navigation |
| `ask-bar.js`, `host.js`, `voice-out.js`, `sfx.js` | ask-bar/voice/status interactions (no cloud call without consent) |
| `agent-cards.js`, `agent-home.js`, `agent-panel.js`, `agent-tools.js`, `people.js` | agent directory/workforce panels (defined vs active workers) |
| `minis.js`, `notch.js`, `world.js`, `markdown.js` | compact panels, notifications, observatory, document rendering |
| `onboarding.css` + `panel.css` | tokens + CRT/dissolve animation source |
| `metadata.json`, `LICENSE.jarvis`, `THIRD_PARTY_NOTICES.jarvis.md` | provenance preserved |

## Implemented shell
- Left JARVIS sidebar with 14 workspace nav entries (`data-testid=nav-*` preserved), LED badges (pending approvals/tasks), active page LED frame.
- Sticky JARVIS topbar: wordmark, live orb avatar, AEGIS status LEDs, public SSE indicator (gated), approval/overlay/click-through controls, audit badge, emergency stop.
- Jarvis page header + dot-grid content surface; responsive breakpoints (`900px`, `640px`) including stacked compact navigation.
- Shared states: active/inactive/hover/focus/disabled/loading/error/success/approval-required/not-configured/simulated/manual-verification-required via `data-state`.
- CSS normalization: original rounded Tailwind controls now use square Jarvis pixel corners; typography mapped to Doto/Martian Mono; dot-grid background.

## Evidence
Screenshots: `screenshots/jarvis-home.png`, `screenshots/aegis-jarvis-home.png`, `screenshots/overlay-compact.png`, `screenshots/overlay-expanded.png` (live Wayland capture via `grim`).
Route/component tests: `screenshots/ui-route-results.json` — **14/14 pass, 0 console errors**.

## Honest limitations
- Original Jarvis source preserved; only additive favicon + stylesheet link added.
- Not every inherited workspace button has a governed mutation alias yet; incoming-only `/api/aegis/*` mutations remain denied (`FRONTEND_API_INTEGRATION.md`).
- No live cloud inference; provider disabled; no key used.
