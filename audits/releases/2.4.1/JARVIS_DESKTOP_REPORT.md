# JARVIS_DESKTOP_REPORT — actual Jarvis UI working on screen

## What "actual Jarvis" is here
Real vendored Jarvis desktop companion UI `apps/desktop/ui/` (NOT the AEGIS React workspaces, NOT the floating overlay). Served directly by the **existing authoritative FastAPI** at `http://127.0.0.1:8770/`. **Existing Jarvis source not modified.**

## Inspected
Existing `~/.local/share/applications/jarvis.desktop` pointed at `/home/adarshjii/Applications/Jarvis.AppImage`, which **does not exist** → broken launcher. **Not overwritten** (per protection rules). Existing `apps/desktop/ui/server.ts` binds `0.0.0.0` → **NOT run** (no wildcard). 

## Verified (executed)
All Jarvis UI routes on **127.0.0.1:8770**: `/` 200, `/gemini.html` 200, `/learning.html` 200, `/projects.html` 200, `/aegis.html` 200, `/showcase/panel/index.html` 200, `/showcase/onboarding/index.html` 200, `/showcase/desktop.html` 200, `/slides/index.html` 200, `/aegis-runtime.js` 200, `/aegis-bridge.js` 200. 
Headless Chrome `--dump-dom` → **7523 bytes**, title `Jarvis Desktop Companion & Showcase`, **no app console errors** (only a preview-log line). `aegis-bridge.js` calls same-origin `/api/v1` with `credentials:same-origin`, CSRF, no secrets. 

## Installed working launcher (new; existing broken jarvis.desktop preserved)
- `~/.local/bin/jarvis-aegis` → `google-chrome-stable --user-data-dir=$HOME/.local/share/aegis/jarvis-browser-profile --app=http://127.0.0.1:8770/ --window-size=1440,900 --window-position=80,60`.
- `~/.local/share/applications/jarvis-aegis.desktop` — moves to Applications as **Jarvis (AEGIS)**; icon chrome; terminal=false. 
- `~/.config/systemd/user/jarvis-aegis.service` — user-level, `After=graphical-session.target aegis-2.4.0-rc1.service`, `Restart=on-failure`, `NoNewPrivileges=yes`, `WantedBy=graphical-session.target`; enabled + started. **No sudo, no system-wide change, no config overwrite.** 

## On screen (verified)
`systemctl --user is-active jarvis-aegis.service` = **active**. `hyprctl clients` lists the real window: **`Window ... -> Jarvis Desktop Companion & Showcase`**, title `Jarvis Desktop Companion & Showcase`. **Jarvis is open on the desktop.** 
**Floating Jarvis companion (Quickshell):** `aegis-overlay.service` **active** + `Configuration Loaded`; transparent always-on-top interactive/click-through overlay. **Physical click-through not verified** (`MANUAL_VERIFICATION_REQUIRED`). 

## Safety
**8765 untouched** (`aegis.service` still active; not bound/restarted). **8770 loopback only; no wildcard.** RC1 + cloud-only adapter active. No local model; no auto-download; no key used/printed/stored; no `.aegis`/data reset; no `git reset --hard`/`clean`; no `sudo`. 

## Honest limits
Jarvis chat/provider actions need an **eligible, authorized cloud provider** (currently disabled; no key; no credentials). Non-AI Jarvis views (showcase, learning, projects, slides, AEGIS status) work locally. Not replacing existing launcher or installing a fake AppImage. 
