# 18 — Resource Usage

Measured via `systemctl --user status aegis-native-companion.service` (`Main PID: 94549`):

- **CGroup Memory (`aegis-desktop` + `WebKitNetworkProcess` + `WebKitWebProcess` + `aegis-sidecar.mjs`):** `323.8 MiB` (`peak: 323.9 MiB`)
- **CPU Time (startup + initial load over 3 s):** `3.411 s`
- **Active Idle Workers:** `0`.
