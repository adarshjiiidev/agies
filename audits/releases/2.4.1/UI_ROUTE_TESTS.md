# UI_ROUTE_TESTS — AEGIS 2.4.1

Method: real headless Chrome with Chrome DevTools Protocol (`Runtime.evaluate`, `Network.enable`, `Log.enable`), fresh profile, page loaded from `http://127.0.0.1:8770/aegis-rc1/`. Each workspace nav was clicked and the rendered page title, `aria-current`, text length and initializing state probed. Raw output: `screenshots/ui-route-results.json`.

| Route / workspace | result |
|---|---|
| jarvis-panel (Command Centre) | PASS |
| omniswarm (Agent Workforce) | PASS |
| learning (Knowledge & Learning) | PASS |
| robotics-lab | PASS |
| software-forge | PASS |
| ai-inference-lab | PASS |
| world-observatory | PASS |
| mirofish | PASS |
| command (L3 Router & Chat) | PASS |
| missions (L6 Sandbox) | PASS |
| pentagi | PASS |
| ryoku | PASS |
| governance (L5 Approvals/Audit) | PASS |
| customization-os | PASS |

**14/14 pass, 0 console errors, 0 failed network requests** after fixes (font path, gated unauthenticated calls, favicon).

Additional checks executed:
- `GET /jarvis-design.css`, `/`, `/aegis-rc1/`, `/favicon.ico`, `/aegis-rc1/favicon.ico` → 200.
- `tsc --noEmit` (lint) PASS; `vite build` PASS; incoming `tsx --test` 20/20; FastAPI `pytest` 52 passed.
- `qmllint` clean; `qs -p apps/overlay/src/AegisOverlay.qml` → Configuration Loaded.

Not automated: physical Wayland click-through, native Tauri webview launch, real provider calls. Marked manual/not-configured elsewhere; not reported as passed.
