# 18 — Live Companion Verification

## 1. Control Socket Lifecycle (`--ctl`)
Verified against live `aegis-native-companion.service` (PID `101445`):
- `status` (initial): `ok: true`, `compact_visible: false`, `presence.presence: "hidden"`, `generation: 0`.
- `summon`: `{"action":"shown:compact","ok":true,"presence":"summoned"}`, `/tmp/opencode/aegis-presence-state.json` updated to `presence: "summoned"`, `visible: true`, `popup_visible: true`, `generation: 2`.
- `status` (after summon): `compact_visible: true`, `pid: 101445` (single instance preserved).
- `dismiss`: `{"action":"dismissed","ok":true,"presence":"hidden"}`, `/tmp/opencode/aegis-presence-state.json` updated to `presence: "hidden"`, `visible: false`, `popup_visible: false`, `generation: 3`.
- `toggle` -> `{"action":"shown:compact","ok":true}`, `hide` -> `{"action":"hidden:compact","ok":true}`, final `status` -> `compact_visible: false`, `generation: 5`.

## 2. Protected Services
- `aegis.service`: `ActiveState=active`, `MainPID=1044` (untouched).
- `aegis-2.4.0-rc1.service`: `ActiveState=active`, `MainPID=1043`, `http://127.0.0.1:8770/api/v1/health` returned `{"ok":true,"status":"healthy","version":"1.0.0",...}`.
