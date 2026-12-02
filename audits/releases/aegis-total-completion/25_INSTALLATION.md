# 25 — Installation

- **Installer:** `bash scripts/aegis-native-os-install.sh --activate` + `systemctl --user restart aegis-native-companion.service`
- **Backup:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T120030Z`
- **Active Service:** `aegis-native-companion.service` (`Main PID: 55006`, sidecar `PID: 55042`).
- **Protected Services:** `127.0.0.1:8765` (`aegis.service`, PID 1044) and `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`, PID 1043) untouched.
- **Status:** `PASS_PHYSICALLY_VERIFIED`.
