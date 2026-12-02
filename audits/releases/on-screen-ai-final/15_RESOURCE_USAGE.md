# 15 — Resource Usage

Measured via `systemctl --user status aegis-native-companion.service` after restart (`Main PID: 36468`):

- **CGroup Total Memory (`aegis-desktop` + `WebKitNetworkProcess` + `WebKitWebProcess` + `aegis-sidecar.mjs`):** `342.6 MiB` (`peak: 343.5 MiB`)
- **CPU Time (startup + initial load over 3 s):** `3.292 s`
- **Active Workers:** `0` at idle; no background capture loop; no local model inference.
