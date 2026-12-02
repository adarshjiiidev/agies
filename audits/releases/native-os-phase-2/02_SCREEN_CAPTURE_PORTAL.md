# 02 — XDG Desktop Portal Screen Capture

- **Modules:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/portal.rs`, `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/portal_screenshot.py`
- **Tauri IPC Commands:** `portal_status`, `portal_capture`, `portal_ocr`, `portal_cleanup`

## Portal Support Verified (2026-12-02)
- `xdg-desktop-portal.service` and `xdg-desktop-portal-hyprland.service` active.
- `gdbus introspect --session --dest org.freedesktop.portal.Desktop --object-path /org/freedesktop/portal/desktop` confirms `org.freedesktop.portal.Screenshot` and `org.freedesktop.portal.ScreenCast` are exposed.

## Lifecycle
1. `portal_capture(consent, interactive)` rejects `consent == false` (`permission_denied`).
2. `portal_screenshot.py` subscribes to `org.freedesktop.portal.Request::Response` on the deterministic `handle_token` DBus path **before** invoking `Screenshot("", { handle_token, interactive })` (race-free).
3. Maps portal response codes: `0` -> moves PNG into `0700` `/tmp/opencode/aegis-captures/portal-<ts>.png` (`0600`), validates PNG magic bytes & `<= 25 MiB` size limit; `1` -> `user_cancelled`; `2` -> `permission_denied`.
4. `portal_cleanup` removes temporary captures inside `/tmp/opencode/aegis-captures/` and refuses any path outside it.
- **Status:** **Implemented and unit-tested** (DBus interface + consent/PNG/cleanup tests); interactive portal dialog requires user click in the portal prompt (**Manual verification required** for interactive dialog).
