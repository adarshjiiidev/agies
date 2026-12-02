# 07 — Live Floating Highlight Engine

- **Renderer:** `apps/overlay/src/HighlightLayer.qml` (Surface B) + `screen_intel.rs` (`build_find_highlights`, `build_error_highlights`, `write_overlay_state`)
- **Highlight Modes Supported:** `guide`, `focus` (subtle dim backdrop outside targets), `explain`, `compare`, `find`, `clear`.
- **Visual Styles:** Color-coded by `region_type` (`error` danger red, `warning` amber, `heading`/`important_region` Jarvis cyan-teal, `user_requested_region` blue) with clamped contextual badges and subtle pulse animation that stops immediately when cleared.
- **Lifetime Policy:** `ttl_ms = 120000` enforced in both Rust (`is_session_stale`) and QML (`HighlightLayer.qml`); `screen_highlight_clear` writes `active: false, highlights: []` atomically.
- **Classification:** Implemented, Built, Layer-Shell Verified (`aegis-highlight-layer` mapped in `hyprctl layers -j`); physical multi-app click-through **MANUAL_VERIFICATION_REQUIRED**.
