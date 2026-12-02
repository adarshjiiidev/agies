# 12 — Build and Installation

- **Build Command:** `cd apps/aegis-2.4.0-rc1/apps/desktop/src-tauri && cargo tauri build` (Exit 0)
- **Install Command:** `bash scripts/aegis-native-os-install.sh --activate && systemctl --user restart aegis-native-companion.service` (Exit 0)
- **Backup Created:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T103739Z`
- **Artifact Paths & SHA-256 Hashes:**
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`: `c14f975982faf328e346219dc3ef49bfda99dcc92417ead21ffb058ac830a14d`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.42 MiB`): `9fcb62e38fc631b7c0967fd4104f53a76a548db3a8d099a2a57f7c0a5e0c851a`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.67 MiB`): `91c7ead8b90ce25b3db82219c243efab1ed7bc7d0b745744ebe5c544d032361f`
- **Active Service:** `aegis-native-companion.service` (`Main PID: 36468`, sidecar `PID: 36505`).
- **Protected Services:** `aegis.service` (`127.0.0.1:8765`, PID 1044) and `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID 1043) untouched.
