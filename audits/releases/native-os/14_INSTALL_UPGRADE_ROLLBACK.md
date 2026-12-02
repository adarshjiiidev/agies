# 14 — Install, Upgrade, and Rollback

- **Prepared Artifacts (Not Activated):**
  - Launcher: `packaging/native-os/aegis-native-companion`
  - Systemd user unit (single autostart mechanism): `packaging/native-os/aegis-native-companion.service`
  - Desktop entry: `packaging/native-os/aegis-native-companion.desktop`
  - Safe installer: `scripts/aegis-native-os-install.sh` (creates timestamped backup under `~/.aegis-integration-backups/native-os-install-<TS>`; refuses port `8765`; does not enable/start systemd unit unless `--activate` is explicitly passed)
  - Non-destructive rollback: `scripts/aegis-native-os-rollback.sh` (disables/stops `aegis-native-companion.service`, restores backup or removes only native-os artifacts; preserves `.aegis/`, SQLite DBs, secrets, RC1, and port `8765`)
- **Existing RC1 Status:** `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`) and `aegis.service` (`127.0.0.1:8765`) remain active and unmodified.
