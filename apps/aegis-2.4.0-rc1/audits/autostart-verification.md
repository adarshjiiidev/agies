# Phase 16 — User-Session Autostart & Single-Instance Verification

- **Generated At:** `2026-11-30T09:34:02.498Z`

- **Systemd User Units:** `packaging/systemd/aegis-core.service` and `packaging/systemd/aegis-overlay.service`.
- **Single-Instance Guard:** Enforced via `tauri-plugin-single-instance` in `apps/desktop/src-tauri/src/main.rs` and systemd unit uniqueness.
- **Target B Status:** `not_tested` (Requires live Ryoku session login/logout cycle).
