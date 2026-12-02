# 19 — Rollback

- **Backups:** `~/.aegis-integration-backups/final-stabilization-*/agies.bundle`, `aegis.db.bak` (`PRAGMA integrity_check = ok`), `~/.aegis-integration-backups/memory-fts-repair-*/aegis.db.bak`, and `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T143201Z`.
- **Rollback Script:** `bash scripts/aegis-native-os-rollback.sh` (non-destructive; preserves `.aegis/`, DBs, RC1 `8770`, and `8765`).
