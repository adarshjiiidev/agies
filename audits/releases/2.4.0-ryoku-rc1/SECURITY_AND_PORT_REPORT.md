# SECURITY_AND_PORT_REPORT — AEGIS-2.4.0-ryoku-rc1

No secrets exposed in logs, reports, Git, frontend bundles, or systemd units. No real Gemini key or credential reused. No credential requested. No `.env` contents printed. No private DB values dumped. `.aegis/secrets/*` (e.g. admin.token, 0600) not read into output, not copied to backups, not printed. No `sudo`, no system packages, no global Python/Node installs, no system-wide services, no firewall changes. Local-first.

## Critical known defect — network binding (FIXED + verified)
Incoming `apps/aegis-2.4.0-rc1/server.ts` originally: `app.listen(PORT, '0.0.0.0', ...)`, `PORT=3000`. **Not acceptable.**
Patched:
- explicit host config `AEGIS_HOST` / `HOST`, **safe default `127.0.0.1`**.
- **reject unsafe wildcard bindings** `0.0.0.0`, `::`, `::0`, `*`, empty — **always, and explicitly in production** (`NODE_ENV=production`); throw + `process.exit(1)`.
- **reject non-loopback** unless `AEGIS_EXPRESS_ALLOW_NON_LOOPBACK=1` (explicit documented authorization); only `127.0.0.1`/`::1`/`localhost`.
- port `AEGIS_PORT`/`PORT`, **default `8770`**; **refuse protected port `8765`**; validate range.
- **bind loopback only; no `0.0.0.0`/`::`/LAN.**
Runtime test (`NODE_ENV=production AEGIS_HOST=127.0.0.1 AEGIS_PORT=8770`): `ss -tlnp` → **`127.0.0.1:8770`**; `app.listen` callback logs loopback. Wildcard tests (`0.0.0.0`, `::`, `*`, empty) → **rejected**. `AEGIS_PORT=8765` → **rejected**. Server stopped afterwards. **Not an installed service.**

## One AEGIS authority (no duplicate)
- Authoritative API/identity/memory/permission/approval/audit = **existing governed FastAPI `apps/api/aegis_api`** (UNMODIFIED). 
- Incoming **Express server is NOT a second authority** in installed system; original form duplicates in-memory engine + memory + execution + auth-less routes → **not installed**; only **UI-serving / narrowly-scoped adapter** when used; no duplicate authn/db/memory/execution ownership. 
- Additive `apps/api/aegis_rc1_adapter.py`. **No incoming execution/agent routes exposed.** **Deny unsafe routes by default.** **No new route bypasses authorization.**
- `AEGIS_EXPRESS_ALLOW_UNSAFE` exists for incoming isolated dev only; **documented NOT a production security bypass**; we don't set it. 
- **No new authentication system.** Reuses `require_principal` (Bearer admin token server-side; HttpOnly `aegis_session` SameSite=Strict + CSRF `x-csrf-token` for cookie mutations; principal identity + audit). PUBLIC_PATHS unchanged (`/api/v1/health`, `/api/v1/auth/login`, `/api/v1/version`, `/aegis-runtime.js`). 

## Incoming security findings (traced in actual source; audit docs treated as claims, verified)
- Incoming Express **no authentication** + ~45 state-changing routes (`/api/aegis/backup`, `/restore`, `/os/automation/run`, `/os/forge/build`, `/memory`, `/desktop/emergency-stop`, `/pentagi/*`, `/omniswarm/*`, `/mirofish/*`, `/capabilities/invoke`, `/approvals/:id/decide`, `/agentmoe/delegate`, `/ryoku/action`, `/os/inference/request-download`, `/os/robotics/*`, `/os/finance/*`, `/secondbrain`, `/leases`, `/projects`, `/cli/lifecycle`, ...). **Not exposed; denied by default.** Not integrated with permission model. 
- Incoming `/api/aegis/*` would not bypass FastAPI auth. 
- **No dynamic execution** in incoming TS (`eval`, `new Function`, `child_process`, `exec`, `spawn`, `execSync`, `spawnSync` — none). Shell invocation only in incoming Ryoku plugin via fixed `curl`/`xdg-open` (validated; **not installed**); incoming overlay no raw hyprctl/uinput; no raw compositor IPC. 
- File operations: incoming uses `fs` reads + `process.cwd()`; `/api/aegis/release/download-zip`, `/api/aegis/backup`, `/api/aegis/restore`, project indexing exclude secrets in incoming engine; **we don't run incoming file-mutating routes**; FastAPI **SafeFS** registered roots read-only + dedicated data root (existing, unchanged). **Existing SafeFS behavior + tests preserved (52 passed).** 
- **Network:** incoming frontend + server loopback; external provider calls (Gemini `@google/genai`, local Ollama/LM Studio/llama.cpp, MCP, World Observatory sources USGS/open-meteo, etc.) are **provider/config, not auto-enabled**; **no external provider key in bundle**; no auto-download GGUF; no automated trading. **CORS:** incoming has none; FastAPI unchanged. **We removed incoming external Google Fonts CDN** (local-first). 
- **Provider calls + credentials:** Gemini key server-side only (`process.env.GEMINI_API_KEY`); incoming `.env.example`/`.env.production.example` contain **placeholders only** (`MY_GEMINI_API_KEY`, `PLACEHOLDER_ROTATED_LOCAL_KEY_DO_NOT_COMMIT`); not printed. Real provider secrets stay in existing protected store/keyring. **No Gemini key reused.** 
- **Source provenance + licensing preserved:** incoming AGPL-3.0-only/GPL notices + LICENSE + THIRD_PARTY + `metadata.json` + `handoff/LEGAL_AND_SOURCE_OBLIGATIONS.md` kept; repo `apps/desktop/ui` Jarvis licenses + `apps/desktop/PROVENANCE.md` + `sources/*` provenance untouched; nothing relicensed. 

## Ports & processes (verified `ss`, `ps`, `systemctl --user`)
- **127.0.0.1:8765** — pre-existing `aegis.service` (**Agies-Rebuild**, separate install) **ACTIVE; NOT touched/not stopped/not rebound/not reconfigured.** Our installer/unit refuse 8765; incoming code asserts protected 8765; overlay/plugin don't call it; **still `127.0.0.1:8765` active after all operations.** FastAPI `run()` default 8765 NOT used; we don't modify it. 
- **8770** — inspected BEFORE use: **free** (no owner) at baseline. Our service `aegis-2.4.0-rc1.service` → **`127.0.0.1:8770`** ONLY. Installer **verifies ownership before starting**; **refuses if owned by another process**; no replace. **No wildcard listener** (`0.0.0.0`/`::` absent); **no LAN**; **no duplicate services**; `systemctl --user daemon-reload`; enable+start only this unit. 
- No other AEGIS service started; incoming Express not installed; overlay not started; Ryoku plugin not auto-installed. 
- **FastAPI startup (this repo; NOT run on 8765):** `PYTHONPATH=apps/api .venv/bin/python -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port 8770`; existing `aegis_api.main:app`; loopback `AEGIS_HOST=127.0.0.1`; `AEGIS_DATA_DIR` repo `.aegis` (existing, backed up; **not reset/replaced/clobbered; no data loss; governed app maintains DB; integrity ok**; not shared with the 8765 other install). Incoming `run()`/Makefile `api` 8765 targets **not used.** 

## Secrets scan (executed; values never printed)
- built bundle `apps/aegis-2.4.0-rc1/dist`: **0** matches for `AIza…`, `sk-…`, `AKIA…`, `GEMINI_API_KEY=`, `PRIVATE KEY`, `admin.token`. (Synthetic redaction-test token in incoming app renamed to `sk-FAKE-REDACTION-TEST-ONLY`; incoming tests' fake `sk-…`/`AIza…` are **not in bundle**; preserved original incoming test in evidence.)
- service logs (`journalctl --user -u aegis-2.4.0-rc1.service`): **no** secrets. unit `Environment`: **no** secrets. 
- repo scan excludes `.git`,`node_modules`,`.venv`,`dist`,`target`,evidence-originals; remaining `sk-…`/`AIza…`/`PRIVATE KEY` hits are **synthetic test fixtures** or inside **`.venv` cryptography library**, **not real secrets**; `.env*` examples **placeholders**; **secrets not tracked** (`.gitignore`); `.aegis/` ignored. 
- **SafeFS** existing unchanged. **CSRF/session** existing unchanged. **Capability denial + policy + audit** existing unchanged. 

## Safety boundaries preserved
8765 protected; loopback-only; no wildcard; no sudo/system packages; user-level only; no secrets in reports; `.aegis`/migrations/DBs/audit/secrets/user settings not reset/replaced/clobbered; no data loss; backed up; no `git reset --hard`/`clean`; no recursive destructive delete; rollback non-destructive. Robotics simulated-only; no physical actuators; no separate hardware safety boundary granted; no automated trading; external info provenance-tagged. Software Forge no direct repo writes w/o governed pathway. No hidden actions; visible logs. **Not claimed physical click-through.**
