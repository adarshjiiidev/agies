# 29 — Resource Usage

Measured via `systemctl --user status aegis-native-companion.service` (`Main PID: 55006`):

- **CGroup Memory (`aegis-desktop` + `WebKitNetworkProcess` + `WebKitWebProcess` + `aegis-sidecar.mjs`):** `361.5 MiB` (`peak: 361.6 MiB`)
- **CPU Time (startup + initial load over 3 s):** `2.579 s`
- **Active Workers at Idle:** `0`.
