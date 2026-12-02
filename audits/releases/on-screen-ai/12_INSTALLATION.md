# 12 — Installation & Artifact Hashes

- **Installer Executed:** `bash scripts/aegis-native-os-install.sh --activate` + `systemctl --user restart aegis-native-companion.service`
- **Backup Created:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T101550Z`
- **Running Service:** `aegis-native-companion.service` (`active (running)`, `Main PID: 26557`, sidecar `PID: 26592`)
- **Artifact SHA-256 Hashes:**
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`: `c5e25bf042ca045f5038689fd6328681110db0f0a8c06d5c17aaeb536566a09e`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage`: `8548fc365b0553bd74b8935ae0b60bca662d7c7df153bd8ecdcd413999c93d74`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb`: `d6969160c92eb68472f7cee3ac69db6bfabde9d7a66ca57f7f248d885d6ab0f5`
- **Protected Services:** `127.0.0.1:8765` (`aegis.service`, PID 1044) and `127.0.0.1:8770` (`aegis-2.4.0-rc1.service`, PID 1043) untouched.
