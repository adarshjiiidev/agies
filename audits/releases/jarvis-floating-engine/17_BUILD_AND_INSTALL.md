# 17 — Build & Installation Report

## 1. Tauri Release Build (`cargo tauri build`)
- Frontend Vite bundle: `1670 modules transformed`, `dist-tauri/index.html`, `dist-tauri/assets/index-DnSXXWB5.css`, `dist-tauri/assets/index-CJrXNrHq.js`.
- Rust release binary: `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`
  - SHA-256: `96a3ebf440b649d403cbfbb1c2bfb4545774ae223540e17323dd4292cbdad9c0`
- AppImage (`104.46 MiB`): `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage`
  - SHA-256: `082d3d3b644a5e03776683fd921c62bc0e2d86b33cfef86b87f5435f55e3da5a`
- DEB (`5.71 MiB`): `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/deb/AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb`
  - SHA-256: `8de5fdd7cbc9ddf33f40021e78a19e85d67584906ed8ba2c903091253de3c9c2`

## 2. Native OS Installation
- Script: `bash scripts/aegis-native-os-install.sh --activate`
- Backup dir: `/home/adarshjii/.aegis-integration-backups/native-os-install-20261202T144505Z`
- Installed binary `/home/adarshjii/.local/bin/aegis-native-companion` SHA-256: `2889740463044a00b39fd8f15536147aff3b69828899920ed73c56c4707942ff`
- Service `aegis-native-companion.service` restarted and verified `active` (PID `101445`).
