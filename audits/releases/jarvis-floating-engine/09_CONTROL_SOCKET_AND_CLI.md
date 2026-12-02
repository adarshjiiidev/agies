# 09 — Single-Authority Control Socket & CLI (`--ctl`)

## 1. Socket & Allowlist
- Socket path: `$XDG_RUNTIME_DIR/aegis-companion.sock` (`0600`).
- `is_valid_ctl_command` allowlist in `main.rs`:
  - `toggle`, `show`, `hide`, `show-main`, `status`, `ptt-start`, `ptt-stop`, `interrupt`, `summon`, `dismiss`, `panel`, `screen`, `clear`.
- Auto-start on `toggle`, `show`, `show-main`, `summon`, `panel` via `systemctl --user start aegis-native-companion.service`.
- `status` returns PID, `compact_visible`, `main_visible`, `recording`, and full `presence` snapshot.
