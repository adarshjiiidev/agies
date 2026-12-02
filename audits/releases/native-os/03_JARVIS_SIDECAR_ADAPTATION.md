# 03 — Jarvis Sidecar Adaptation

- **Source:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/aegis-sidecar.mjs`
- **Supervisor:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/sidecar.rs`

## Adaptation from Upstream (`af7465f849d64f9bfffef4519e50ca0d4670e23e`)
- Upstream `sidekick.mjs` / `tools.mjs` / `safety.mjs` were adapted to operate strictly as a supervised **stdio** tool coordinator under the FastAPI authority (`http://127.0.0.1:8770`).
- **Credentials:** Reads the server-side admin token from `${AEGIS_DATA_DIR}/.aegis/secrets/admin.token` (`0600`) for loopback `Authorization: Bearer` headers; never emits the token to stdout, stderr, or the WebView.
- **Supervision (`sidecar.rs`):**
  - `spawn_sidecar`: spawns `node aegis-sidecar.mjs` with `Stdio::piped()` stdin/stdout and `Stdio::null()` stderr, tracking `generation` and `health`.
  - `restart_sidecar`: cleanly stops any running child, resets `quitting = false`, and respawns.
  - Crash recovery: bounded `BACKOFF = [1, 3, 10]` seconds within `CRASH_WINDOW = 300s`; emits `sidecar-event` `{"event":"failed"}` if the restart budget is exceeded.
  - Shutdown (`stop_sidecar`): sets `quitting = true`, sends `{"type":"shutdown"}` on stdin, kills and waits on child PID so no orphan Node processes remain.
- **No TCP listener:** Confirmed via `ss -tlnp` during live execution (`sidecar/desktop TCP listeners: []`).
