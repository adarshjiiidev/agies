# INTEGRATION_REPORT — AEGIS-2.4.0-ryoku-rc1 → existing Ryoku repo (Target B)

**Mission:** integrate, build, test, install, verify incoming release onto existing Ryoku Linux install. Not a plan; executed.
**Branch:** `integration/aegis-2.4.0-ryoku-rc1`. **Baseline HEAD (pre-change):** `d8b334c32ba1bfe2cb5c5b658ceae69e48100b75`, branch `master`, status `## master` + `?? aegis-unified-operating-platform.zip`. Re-confirmed actual state; terminal history not assumed.
**Release:** `AEGIS-2.4.0-ryoku-rc1`. **Source:** `/home/adarshjii/Projects/agies-import.GR5Ivk/inner.l9bJrY`. **Original repo NOT deleted/reset/cleaned/recreated; no `git reset --hard`/`git clean`/destructive `rm`/broad overwrite.**
**Incoming source directory verified; manifest re-verified: 197 entries, 0 missing, 0 SHA-256 mismatch, 0 unmanifested, totalFiles=197.** (Incoming ZIP/path-safety results accepted per mission; independently re-verified hashes.)

## Architecture decision — ONE AEGIS authority
- **Authoritative API, identity, memory, permission, approval, audit owner = existing governed FastAPI `apps/api/aegis_api`** (UNMODIFIED). Single authority. No second backend installed. No duplicate auth/DB/memory/execution ownership.
- Incoming **Express `server.ts`** is a **separate, unauthenticated, in-memory second authority in its original form** → **not run as a service**; fixed (see `SECURITY_AND_PORT_REPORT.md`) + isolated + **unsafe routes denied by default** + runtime-tested; **not an installed service**. 
- Incoming **frontend + domain engines** integrated through an **authenticated, explicit adapter**: `apps/api/aegis_rc1_adapter.py` (additive). Authoritative ops go through existing `/api/v1/*` with `require_principal` + policy + approval. No new route bypasses authorization. 
- Incoming React app = **isolated app** `apps/aegis-2.4.0-rc1/`; served at `http://127.0.0.1:8770/aegis-rc1`. Existing **Jarvis** at `http://127.0.0.1:8770/`. Existing repo **FastAPI not disabled**.
- **Ports:** 8765 (other install `aegis.service`, Agies-Rebuild) **untouched, still active**; AEGIS **127.0.0.1:8770**; **no wildcard**; **no LAN**. 
- **Simulated vs physical:** robotics `SIMULATED_ONLY_NOT_PHYSICAL`; no physical actuators; MiroFish/OASIS honest status; no real MiroFish/OASIS runtime claimed; **no automated trading** (`autoTradingAllowed=false`); finance educational; **screen secret redaction preserved; sensitive screenshots not stored**; **memory uses existing governed authority**.
- **Omniswarm:** 120-agent defs + resource-aware scheduler; **no 120 concurrent workers**; only appropriate limited workers for this hardware (8 CPU / ~7.6GB RAM). No model auto-download. **No credentials reused; no secrets in logs/bundles/reports.**

## Single-authority adapter (authenticated, no bypass)
`apps/api/aegis_rc1_adapter.py`:
- `GET /api/aegis/health`, `/api/aegis/version`, `/api/aegis/state` (read-only, no secrets) — **`require_principal`** (Bearer admin token OR HttpOnly `aegis_session` + CSRF; **no public bypass**; unauthenticated → **401**, verified).
- **Unsafe methods (POST/PUT/PATCH/DELETE/OPTIONS `/api/aegis/*`) → 403 `UNSAFE_ROUTE_DENIED`**; unknown reads → 404; **no incoming execution/agent routes exposed**. Provider keys never returned. `geminiConfigured` boolean only.
- Serves built incoming app `/aegis-rc1`. Added before root static mount. 
**Incoming frontend adaptation (documented):** nested app seeded with client-side engine state so it renders even when not authenticated; server calls still require auth; no token put in browser; no secrets in bundle. External **Google Fonts CDN removed** (local-first). Browser-crypto `createHash` fixed. **Not every incoming panel's mutating action is wired to FastAPI** (incoming-only `/api/aegis/*` mutations denied) — see remaining blockers.

## Incoming features integrated (not silently skipped) — see FILE_RECONCILIATION (all 197)
Omniswarm + 120 agents + orchestration; Engineering OS; **Robotics Engineering Lab 20-stage + PID + 2-link kinematics (simulated-only)**; **Software Forge** isolated + patch manifests + hashes + approval + rollback; **AI Inference Lab + Hardware Doctor + model catalogue**; **World Observatory**; **Finance/Markets**; **screen explanation + redaction**; **learning + memory (governed)**; React workspaces + executive panels + Jarvis components + inference workspace + supporting assets; **native Tauri scaffolding**; **Quickshell overlay**; **Ryoku plugin**; release evidence + docs + licenses + provenance. **Incoming originals byte-preserved.**

## Native desktop / overlay / Ryoku
- **Tauri v2** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri`; Rust 1.99.1; `cargo check` + `cargo build` PASS. `tauri build` packaging (appimage/deb) NOT run (not claimed); no system deps installed. 
- **Overlay** repo `apps/overlay` unchanged + qmllint + `qs` "Configuration Loaded"; transparency/always-on-top/click-through/manual test/hotkey conflict preserved. **Physical click-through NOT verified.** **Overlay not started as a service.** 
- **Ryoku** v1.1.0; `ryoku plugin validate` existing 0/0 + incoming-adapted 0/0; **not auto-installed; no auto permission acceptance; existing plugins + user Ryoku config preserved.**

## Install (user-level; no sudo; no system changes)
See `INSTALL_AND_ROLLBACK.md`. `scripts/aegis-target-b-install-ryoku.sh`. **user systemd `aegis-2.4.0-rc1.service`** on **127.0.0.1:8770**; backups; port-owner check; reload; enable+start only this service; rollback tested. **8765 not touched.** 

## Completed & tested vs integrated-not-tested vs blocked
### Completed & tested (executed, evidence in TEST_RESULTS)
Existing FastAPI **52 passed**; incoming **20 passed** + tsc + build; production frontend build; headless-browser render no app console errors; API authority + auth + unsafe-deny verified; FastAPI single-authority health; **incoming Express fix bound 127.0.0.1:8770** + wildcard/8765 rejection + ss; **Cargo check + build**; **qmllint + Quickshell load**; **Ryoku validate**; **port 8765 unchanged + 8770 loopback only**; **no wildcard listener**; **no secrets in logs/git/bundle**; **service installed + health**; **rollback tested + reinstall**; **SQLite online backup + integrity**; **8765 service untouched**.
### Integrated but not runtime-tested
Incoming `aegis-overlay.qml`/`aegis-overlay-gtk.py`; incoming Ryoku plugin (validated, not installed); incoming Tauri full `tauri build`; nested incoming `npm run dev` standalone Express mode (we deny unsafe; frontend served by FastAPI); all incoming-only mutating `/api/aegis` routes (denied); MiroFish/OASIS sidecars; real external providers; **incoming panels' server-backed mutations end-to-end in browser**.
### Installed but disabled / not started
Incoming overlay variants; incoming Ryoku plugin; Tauri binary (built, not launched); `aegis-rc1-jarvis` extra desktop entry. 
### Blocked by unavailable dependencies
`bun` not installed (used npm + legacy-peer-deps + generated lockfile; incoming `bun.lock` preserved); full `tauri build` packaging tooling not exercised; MiroFish/OASIS sidecars absent; physical hardware absent; real Gemini/external provider keys not provided (none printed/reused). 
### Still simulated / not physically verified
Robotics `SIMULATED_ONLY_NOT_PHYSICAL`; MiroFish/OASIS simulated; no physical **click-through**; no physical hardware; no automated trading.
