# 13 — Resource Usage

Measured via `systemctl --user status aegis-native-companion.service` (`Main PID: 46914`):

- **CGroup Memory (`aegis-desktop` + `WebKitNetworkProcess` + `WebKitWebProcess` + `aegis-sidecar.mjs`):** `314.8 MiB` (`peak: 315.4 MiB`)
- **CPU Time (startup + initial load over 3 s):** `3.009 s`
- **Audio RMS Polling:** Runs only while `recording == true` (`120 ms` interval), stops immediately on `ptt-stop` or `interrupt`.
