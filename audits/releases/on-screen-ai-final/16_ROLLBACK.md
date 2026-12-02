# 16 — Rollback

- **Repo & Hyprland Backup:** `~/.aegis-integration-backups/on-screen-ai-final-*/agies.bundle` and `~/.aegis-integration-backups/on-screen-ai-final-*/hypr/`
- **Installer Backup:** `~/.aegis-integration-backups/native-os-install-*`
- **Rollback Steps:**
  1. `bash scripts/aegis-native-os-rollback.sh` (stops/disables `aegis-native-companion.service`, restores/removes only native-os user artifacts; preserves `.aegis/`, DBs, RC1, and `8765`).
  2. Restore `~/.config/hypr/user.lua` from `~/.aegis-integration-backups/on-screen-ai-final-*/hypr/user.lua` and run `hyprctl reload`.
