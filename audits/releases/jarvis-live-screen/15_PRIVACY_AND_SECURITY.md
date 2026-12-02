# 15 — Privacy & Security

## 1. Hardening Measures
- `ensure_safe_ipc_dir` and atomic temp writers in `presence.rs` and `screen_intel.rs` reject symlinks (`symlink_metadata`) and enforce `0700` directory / `0600` file permissions.
- `$XDG_RUNTIME_DIR/aegis-companion.sock` enforces `0600` permissions and static `is_valid_ctl_command` allowlist.
- `GEMINI_API_KEY` is stored ONLY in `~/.config/aegis/companion.env` (`0600`) and `8770`'s server-side `SecretStore` — never in git, logs, or QML.
- Protected services `aegis.service` (`8765`, PID `1044`) and `aegis-2.4.0-rc1.service` (`8770`, PID `1043`) remain untouched.
