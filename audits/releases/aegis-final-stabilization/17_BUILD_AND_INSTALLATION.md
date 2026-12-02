# 17 — Build and Installation

- **Build:** `cargo tauri build` (Exit 0)
- **Install:** `bash scripts/aegis-native-os-install.sh --activate && systemctl --user restart aegis-native-companion.service`
- **Backup:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T143201Z`
- **SHA-256 Hashes:**
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`: `2ff393483b209c0160dfa8ad294a6f89f1ff1a985a546091304b12f26d6407fc`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.46 MiB`): `0bdb593c2ed70662cecd34234298e718bd8549299acfce1fd68519a96b99afbf`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.70 MiB`): `c65d6ceb769d64ef0d469695cedf55b7f4991bdcac3cd623169968796fa01371`
- **Active Service:** `aegis-native-companion.service` (`Main PID: 94549`, sidecar `PID: 94587`).
- **Protected Services:** `127.0.0.1:8765` (`aegis.service`, PID 1044) & `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`, PID 1043) untouched.
