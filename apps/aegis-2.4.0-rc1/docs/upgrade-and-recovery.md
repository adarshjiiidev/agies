# Phase 23 — AEGIS Upgrade, Rollback & Disaster Recovery Guide (Ryoku Linux)

- **Generated At:** `2026-11-30T09:34:02.498Z`

## 1. Safe Upgrade Procedure
1. Create a verified SQLite & state backup: `./bin/aegis backup pre-upgrade`
2. Stage the new export into `handoff/incoming/AEGIS_EXPORT/` via `bash scripts/target-b-preflight-and-reconcile.sh AEGIS_EXPORT.zip`
3. Run `bash scripts/target-b-install-ryoku.sh upgrade`

## 2. Instant Rollback
```bash
bash scripts/target-b-install-ryoku.sh rollback
```

## 3. Non-Destructive Uninstall (Preserving User Data)
```bash
bash scripts/target-b-install-ryoku.sh uninstall
```
User memories, Second Brain `_raw` files, and audit logs in `~/.local/share/aegis` are never deleted by `uninstall`.
