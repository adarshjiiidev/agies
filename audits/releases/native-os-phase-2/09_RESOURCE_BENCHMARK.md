# 09 — Resource Benchmark

Measured on live Ryoku Linux laptop (8 CPU cores, 7.5 GiB RAM) during `systemctl --user status aegis-native-companion.service`:

- **CGroup Total Memory (Tauri host + WebKitNetworkProcess + WebKitWebProcess + Node sidecar):** `295.9 MiB` (`peak: 296 MiB`)
- **Tauri Host (`aegis-desktop` PID 20096) RSS:** `138,976 KiB` (`~135.7 MiB`)
- **CGroup CPU time (startup + initial WebView load over 4 s):** `3.301 s`
- **Bounded Buffers:**
  - Sidecar JSONL line limit: `1_048_576` bytes (`1 MiB`)
  - Sidecar request timeout: `30 s`
  - Audio push-to-talk max duration: `60 s`
  - Portal PNG size limit: `25 MiB`
  - No 120-worker spawn: `0` active workers at idle.
