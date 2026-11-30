# INSTALL_AND_ROLLBACK — AEGIS 2.4.1

**RC1 service `aegis-2.4.0-rc1.service` (127.0.0.1:8770) kept operational; 2.4.1 additive; NOT forced-upgrade; not renamed; not declared released.** 

## Backup (new, verified; not overwritten)
`~/.aegis-integration-backups/aegis-2.4.0-rc1-20261130T114633Z/` (+ RC1 `...T104446Z`); `git bundle verify` ok; SQLite online backup + `integrity_check`; no secrets in report. 

## Apply additive changes (user-level; no sudo; regression first)
1. backup. 2. `PYTHONPATH=apps/api .venv/bin/python -m pytest apps/api/tests -q` (52). 3. (`cd apps/aegis-2.4.0-rc1 && npm run lint && npm test && npm run build`). 4. verify 8770 ownership; 8765 untouched. 5. `systemctl --user daemon-reload && systemctl --user restart aegis-2.4.0-rc1.service`. 6. `GET /api/v1/health`, `/aegis-rc1`, `/api/aegis/diagnostics` (auth). 7. `ss`. 8. rollback readiness. 

## Exact rollback command (RC1 baseline)
```
cd /home/adarshjii/Projects/agies
scripts/aegis-target-b-rollback.sh /home/adarshjii/.aegis-integration-backups/install-<RC1-TS>
```
or restore repo `apps/api/aegis_rc1_adapter.py` + `apps/aegis-2.4.0-rc1/` from Git baseline `integration/aegis-2.4.0-ryoku-rc1`, `git bundle` restore, `systemctl --user daemon-reload && systemctl --user restart aegis-2.4.0-rc1.service`. **Non-destructive; never erases user data; never touches 8765; no `git reset --hard`/`git clean`.** 
