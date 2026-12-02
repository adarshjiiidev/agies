# 14 — Security, Privacy & Protected Services

## 1. Permissions & Redaction
- `/tmp/opencode/aegis-presence-state.json` and `$XDG_RUNTIME_DIR/aegis-companion.sock` are created with `0600` owner-only permissions.
- `audit_native` records metadata only (`content_logged: false`, `no_content: true`).
- `is_valid_ctl_command` enforces a strict static allowlist (tested against `"rm -rf /"`).

## 2. Protected Services
- `aegis.service` (`127.0.0.1:8765`) and `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`) remain untouched and un-restarted.
