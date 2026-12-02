# 18 — Build, Install & Rollback

## 1. Release Artifacts (`cargo tauri build`)
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`
  - SHA-256: `fc20346b34b1ce29dc6775e138ecd86df76acd85b7beb68f40556d303e55c5ee`
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.49 MiB`)
  - SHA-256: `03d5e8f013f57d8c7070eb56915c3fce35a70196c65483749178199e642bf0d7`
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.74 MiB`)
  - SHA-256: `0c92ea3c3d6452d8d8490034e557561fbc6ed71f0b15e4e9675e708877443a69`

## 2. Installation & Rollback
- Installed via `bash scripts/aegis-native-os-install.sh --activate` (backup dir `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T151159Z`).
- Launcher `/home/adarshjii/.local/bin/aegis-native-companion` SHA-256: `2889740463044a00b39fd8f15536147aff3b69828899920ed73c56c4707942ff`.
- Systemd unit `~/.config/systemd/user/aegis-native-companion.service` includes `EnvironmentFile=-%h/.config/aegis/companion.env` (`0600`) and is `active` (PID `117034`).
- Rollback script: `/home/adarshjii/Projects/agies/scripts/aegis-native-os-rollback.sh`.
