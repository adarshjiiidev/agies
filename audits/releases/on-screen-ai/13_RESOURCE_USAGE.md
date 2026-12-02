# 13 — Resource Usage

Measured on live Ryoku Linux laptop (`8` CPU cores, `7.5 GiB` RAM) via `systemctl --user status aegis-native-companion.service` after restart:

- **CGroup Memory (`aegis-desktop` + `WebKitNetworkProcess` + `WebKitWebProcess` + `aegis-sidecar.mjs`):** `301.2 MiB` (`peak: 301.7 MiB`)
- **CPU Time (startup + initial load over 3 s):** `3.042 s`
- **Active Workers:** `0` at idle; no background continuous capture, no local model inference, no polling loops in `HighlightLayer.qml` (uses `FileView` with `watchChanges: true`).
