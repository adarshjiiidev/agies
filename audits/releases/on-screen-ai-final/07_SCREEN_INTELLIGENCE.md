# 07 — Screen Intelligence Pipeline

- **Rust Modules:** `portal.rs` (`portal_screenshot.py`), `screen_intel.rs`, `hyprland.rs`
- **Sidecar Module:** `screen_vision.mjs` (`screen.status`, `screen.analyze`, `screen.find`, `screen.cancel`)
- **Pipeline:** `screen_capture_and_ocr` -> `portal_screenshot.py` (DBus `org.freedesktop.portal.Screenshot`) -> `parse_png_dimensions` (`IHDR`) -> `focused_monitor_geometry` (`hyprctl monitors -j`) -> `run_ocr_tsv` (`tesseract`) -> `redact_secrets` -> immediate PNG `cleanup_capture` -> `write_overlay_state` (`/tmp/opencode/aegis-overlay-state.json`, `0600`).
- **Freshness:** `120_000 ms` TTL and monitor-geometry change detection (`is_session_stale`).
