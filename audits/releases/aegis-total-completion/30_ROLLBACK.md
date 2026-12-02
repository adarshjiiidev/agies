# 30 — Rollback

- **Backups:** `~/.aegis-integration-backups/total-completion-*/agies.bundle`, `~/.aegis-integration-backups/total-completion-*/.aegis`, and `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T120030Z`.
- **Rollback Script:** `bash scripts/aegis-native-os-rollback.sh` (disables/stops `aegis-native-companion.service`, restores/removes native-os user artifacts without touching `.aegis/`, DBs, RC1 `8770`, or `8765`).
