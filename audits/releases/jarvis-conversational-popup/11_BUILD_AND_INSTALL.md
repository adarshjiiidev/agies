# 11 — Build and Install

- **Build:** `cargo tauri build` (Exit 0)
- **Install:** `bash scripts/aegis-native-os-install.sh --activate && systemctl --user restart aegis-native-companion.service` (Exit 0)
- **Backup:** `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T114413Z`
- **Artifact SHA-256 Hashes:**
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`: `7941cf2cf470851815d0e371db3ff7a0caf20cf935ddddb2f1c8fcb5db29e094`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.44 MiB`): `5115ba24cccf08de5d8ec7b319ba991cec7a8a2cc56e15e5ed313cc5f8c4b2d4`
  - `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.69 MiB`): `9874835686687e22fc4f6c4971eb8bd20407fec4bb6c5b142bc5ab01f99c7cd0`
- **Active Service:** `aegis-native-companion.service` (`Main PID: 46914`, sidecar `PID: 46950`).
