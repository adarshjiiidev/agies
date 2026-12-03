# 18 — Build, Install & Rollback

## 1. Release Artifacts (`cargo tauri build`)
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`
  - SHA-256: `6600d90eef75796fedd62eb1ff565169f22fa5d8ac4c973816969f144263c2b1`
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.49 MiB`)
  - SHA-256: `34d958028e1fb03ad55318f0653149e25fc1835c597492336d83433c134400d5`
- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.75 MiB`)
  - SHA-256: `34a84fb35b19d46f0acf60d2f3c940d7a907417b7a349bb8cdd0a7d2458aded1`

## 2. Services & Rollback
- `aegis-native-companion.service`: `active` (PID `23718`), installed via `scripts/aegis-native-os-install.sh --activate` (backup `/home/adarshjii/.aegis-integration-backups/native-os-install-20261203T024521Z`).
- `aegis-hermes-gateway.service`: `active`, listening loopback-only on `127.0.0.1:8642`.
- Rollback script: `/home/adarshjii/Projects/agies/scripts/aegis-native-os-rollback.sh`.
