# 17 — Build, Install & Rollback

- `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/aegis-desktop`
  - SHA-256: `9df304ee3b6d890e01aef5b3a766dab45782c7794a712a5390c38292fab4d53a`
- `AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.AppImage` (`104.50 MiB`)
  - SHA-256: `3a2da4e3c680924e212d65a88d5412e0eb5ca3633b77bf8bd41175e58d33ad78`
- `AEGIS Personal Intelligence & Engineering OS_2.4.1_amd64.deb` (`5.75 MiB`)
  - SHA-256: `823360d7d9cc7e9c58603f9e6e56fcd1d0fbf4d8fdd6ea4deebeae18887b902e`
- Packaged `target/release/sidecar/` verified containing `mcp_auth_store.mjs`, `aegis-mcp-bridge.mjs`, `aegis-sidecar.mjs`, `hermes_client.mjs`, `conversation.mjs`, `mcp-supervisor.mjs`, `portal_screenshot.py`, `screen_vision.mjs`, `second_brain.mjs`, `speech.mjs`.
- Installed via `scripts/aegis-native-os-install.sh --activate` (backup `/home/adarshjii/.aegis-integration-backups/native-os-install-20261203T030501Z`), rollback via `scripts/aegis-native-os-rollback.sh`.
