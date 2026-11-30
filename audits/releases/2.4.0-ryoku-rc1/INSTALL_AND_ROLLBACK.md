# INSTALL_AND_ROLLBACK — AEGIS-2.4.0-ryoku-rc1

**User-level only. No sudo. No system packages. No global Python/Node. No system-wide services. No firewall. No Ryoku config overwrite. No 8765. No secrets.**

## Protected baseline
- Repo NOT deleted/reset/cleaned/recreated. Branch `integration/aegis-2.4.0-ryoku-rc1`. No `git reset --hard`/`git clean`/recursive destructive delete/broad overwrite. 
- Not reset/replaced/clobbered: `apps/api/aegis_api/`, `apps/desktop/ui/`, `migrations/`, SQLite DBs, `.aegis/`, memory, audit logs, auth secrets, user settings, Ryoku config, existing plugins, `apps/overlay`. **Provenance + licenses preserved.** No data loss; governed app appends (audit); timestamped backup + `PRAGMA integrity_check`.
- **Port 8765 strictly protected** (`aegis.service`, Agies-Rebuild, separate): not stopped/bound/restarted/reconfigured/touched. **8770 inspected before use; installer verifies ownership; refuses if owned; no replace.** Loopback only.

## Timestamped backup (outside repo; never overwrites; no secrets in report)
Created `/home/adarshjii/.aegis-integration-backups/aegis-2.4.0-rc1-<TS>/` (pre-change) + per-install `install-<TS>/`:
- tracked source via `git bundle` + `git bundle verify`; HEAD/branch/status. 
- user systemd units `~/.config/systemd/user`. 
- existing AEGIS launcher `~/.local/bin/aegis` + desktop entries `~/.local/share/applications/*.desktop`. 
- relevant config; **Ryoku plugin state `~/.config/ryoku/plugins.json` + `user_edits` + repo Ryoku plugin + overlay**; existing overlay config. 
- **SQLite via SQLite ONLINE BACKUP API** (not naive copy); verified `integrity_check`. 
- **NO secrets copied / NO secrets in report** (secret names only; `.aegis/secrets`, `keyring.json`, admin.token excluded). 
Existing backups never overwritten; installer refuses if dest exists. 

## Install
```
cd /home/adarshjii/Projects/agies
scripts/aegis-target-b-install-ryoku.sh
```
Safe installer (`set -euo pipefail`; root=actual monorepo root; **not** incoming untrusted installer):
1. safety preconditions (never 8765; loopback; existing FastAPI present; isolated app present; project venv; **no sudo/global**).
2. **port ownership check BEFORE starting** `127.0.0.1:8770`; refuse other owner; only restart our own.
3. **build correct ISOLATED app** `apps/aegis-2.4.0-rc1` (`npm ci --legacy-peer-deps` / `npm install`; `npm run build`; **not a standalone root app; FastAPI authority preserved**). 
4. **timestamped backup before replacing** any user-level unit/launcher/desktop; `ROLLBACK_INFO.txt`. 
5. install user launcher `~/.local/bin/aegis-2.4.0-rc1` (no secrets; `PYTHONPATH`, `AEGIS_HOST=127.0.0.1`, `AEGIS_PORT=8770`, `AEGIS_DATA_DIR`=repo `.aegis`, `exec uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port 8770`). 
6. user-level systemd `~/.config/systemd/user/aegis-2.4.0-rc1.service` (loopback; `NoNewPrivileges`; `PrivateTmp`; **no secrets in unit**; **not** `aegis.service`/8765; `WantedBy=default.target`). 
7. user desktop entries `aegis-2.4.0-rc1.desktop` (→ `http://127.0.0.1:8770/aegis-rc1`) + `aegis-2.4.0-rc1-jarvis.desktop` (→ `http://127.0.0.1:8770`); existing entries preserved. 
8. `systemctl --user daemon-reload`; **enable + start ONLY `aegis-2.4.0-rc1.service`; no duplicate; nothing on 8765.** 
9. verify `ss` **127.0.0.1:8770**, **no wildcard**, **8765 unchanged**, `GET /api/v1/health`. 
10. Ryoku plugin **NOT auto-installed**; validate separately; no auto permission acceptance. 

**Active service (verified):** `aegis-2.4.0-rc1.service` **active+enabled**, `WorkingDirectory=repo`, `ExecStart=.venv/bin/python -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port 8770`, **`AEGIS_HOST=127.0.0.1`**, `AEGIS_DATA_DIR=repo/.aegis`, `PYTHONPATH=apps/api`, **no secrets**. `ss -tlnp` → **`127.0.0.1:8770`**; **no `0.0.0.0`/`::`**; `GET /api/v1/health` 200; `GET /aegis-rc1` 200. 
**UI:** opens at `http://127.0.0.1:8770/aegis-rc1` (incoming) + `http://127.0.0.1:8770/` (Jarvis); headless-browser render verified; no app console errors. `xdg-open` desktop entries. 
**Overlay:** not started as service. Validate then (graphical session + `qs`): `qs -p apps/overlay/src/AegisOverlay.qml`. 

## Ryoku plugin (not auto-installed; no auto-accept)
```
ryoku plugin validate integrations/ryoku/plugin                                            # existing -> 0/0
ryoku plugin validate apps/aegis-2.4.0-rc1/integrations/ryoku/ryoku-plugins/aegis          # incoming adapted -> 0/0
# manual install ONLY after reviewing permissions; do NOT use --yes / --allow-findings:
# ryoku plugin add apps/aegis-2.4.0-rc1/integrations/ryoku/ryoku-plugins/aegis
```
Incoming plugin adapted: loopback **8770**, no **8765**, no privileged; (its `/api/aegis/*` needs the authenticated adapter; emergency-stop unsafe route denied). Existing `integrations/ryoku/plugin` preserved. 

## EXACT ROLLBACK COMMAND
```
cd /home/adarshjii/Projects/agies
scripts/aegis-target-b-rollback.sh /home/adarshjii/.aegis-integration-backups/install-<TS>
```
(omit arg → newest `install-*`.) 
Rollback (non-destructive): restores previous launcher + desktop entries + previous unit from backup OR removes ONLY generated `aegis-2.4.0-rc1.service` + `aegis-2.4.0-rc1*` + `aegis-2.4.0-rc1*.desktop`; `disable --now` ONLY ours; `daemon-reload`; restart previous if present. **Never erases user data; never touches `.aegis`, DBs, secrets, memory, audit logs, other services, Ryoku config, or 8765.** 

**Rollback TESTED + verified:** run rollback → `8770` freed, `8765` intact, unit/launcher removed, **user data intact**; then re-install → service active + health 200. 

## Uninstall (non-destructive)
Same as rollback with no previous version; removes ONLY our generated unit + launcher + desktop; **never erases user data.** 

## Remaining blockers
`bun` unavailable; full `tauri build` packaging not run; MiroFish/OASIS sidecars absent; physical hardware + physical click-through not verified; real external provider keys not provided; incoming-only mutating `/api/aegis/*` routes denied pending FastAPI integration; (incoming `.aegis` single-memory uses repo existing authority; not a second store). 
