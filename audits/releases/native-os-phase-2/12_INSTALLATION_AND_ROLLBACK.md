# 12 — Installation and Rollback Verification

- **Installed User Artifacts (via `scripts/aegis-native-os-install.sh --activate`):**
  - `~/.local/bin/aegis-native-companion`
  - `~/.config/systemd/user/aegis-native-companion.service` (enabled under `graphical-session.target`)
  - `~/.local/share/applications/aegis-native-companion.desktop`
- **Backup Created:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T100452Z`
- **Single Autostart Mechanism:** Systemd user unit only; no duplicate XDG `~/.config/autostart/` entry created.
- **Rollback Command:** `bash scripts/aegis-native-os-rollback.sh` (disables/stops `aegis-native-companion.service` and removes only native-os user artifacts while preserving `.aegis/`, DBs, RC1, and `127.0.0.1:8765`).
