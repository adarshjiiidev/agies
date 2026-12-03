# 08 — FastAPI Live Activation Plan

## 1. Current Status
- `apps/api/aegis_api/hermes_bridge.py` and `apps/api/aegis_api/routers/hermes_r.py` are **unit tested** (`pytest` `65 passed`) and registered in `apps/api/aegis_api/main.py`.
- The running `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID `1098`) is **protected** and was **not restarted**, so `/api/v1/hermes/*` routes are **NOT claimed live** on `8770`.

## 2. Controlled Activation Procedure (When Authorized)
1. Back up `/home/adarshjii/Projects/agies/.aegis/aegis.db` and `~/.config/aegis/hermes.env`.
2. Run `pytest apps/api/tests/test_hermes_bridge.py -q`.
3. Restart ONLY `aegis-2.4.0-rc1.service`: `systemctl --user restart aegis-2.4.0-rc1.service` (never touch `aegis.service` on `8765`).
4. Smoke-test `GET http://127.0.0.1:8770/api/v1/hermes/capabilities` with `admin.token`.
5. Rollback: `git checkout` previous commit and `systemctl --user restart aegis-2.4.0-rc1.service` + restore `aegis.db.bak`.
