# 04 — Single-Instance Control Channel

- **Implementation:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/main.rs` (`ctl_socket_path`, `start_ctl_listener`, `run_ctl_client`, `toggle_compact`)
- **Socket Path:** `$XDG_RUNTIME_DIR/aegis-companion.sock` (`0600` permissions inside `0700` user-owned runtime dir; removed cleanly on `RunEvent::Exit`).
- **Allowlisted Commands (`is_valid_ctl_command`):** `toggle`, `show`, `hide`, `show-main`, `status` (max 256-byte read, 2s/3s timeouts).
- **Auto-start on demand:** If the socket is unavailable on `toggle`/`show`/`show-main`, `--ctl` runs `systemctl --user start aegis-native-companion.service` and waits up to 5s for readiness.
- **No network listeners:** Uses Unix domain socket only; `ss -tlnp` confirms zero new TCP listeners.
