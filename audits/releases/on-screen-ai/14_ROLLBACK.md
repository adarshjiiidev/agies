# 14 — Rollback Procedure

- **Backup Bundle:** `~/.aegis-integration-backups/on-screen-ai-*/agies.bundle` (64 MiB)
- **Installer Backup:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T101550Z`
- **Rollback Script:** `bash scripts/aegis-native-os-rollback.sh`
  - Stops and disables `aegis-native-companion.service`.
  - Restores previous `~/.local/bin/aegis-native-companion`, `~/.config/systemd/user/aegis-native-companion.service`, and `~/.local/share/applications/aegis-native-companion.desktop` (or removes them if none existed).
  - Never erases `.aegis/`, SQLite DBs, memory, audit logs, RC1 (`8770`), or `aegis.service` (`8765`).
