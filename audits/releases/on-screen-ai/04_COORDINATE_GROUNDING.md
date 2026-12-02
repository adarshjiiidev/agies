# 04 — Coordinate Grounding & Geometry Validation

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/screen_intel.rs`
- **Explicit Coordinate Types:** `PixelRect` -> `NormalizedRect` (`0..1`) -> `LogicalRect` (compositor coordinates).
- **Conversion Functions:**
  - `parse_png_dimensions`: Reads PNG `IHDR` width/height.
  - `focused_monitor_geometry`: Reads `hyprctl monitors -j` (`x`, `y`, `width`, `height`, `scale`) and computes `logical_width = width / scale`, `logical_height = height / scale`.
  - `pixel_to_normalized` & `normalized_to_logical`: Supports negative monitor origins (e.g. `x = -1920`) and HiDPI scaling (`scale = 2.0`).
- **Validation (`validate_normalized_bbox`):** Rejects `NaN`, infinite values, negative/zero area, out-of-bounds (`> 1.005`), and accidental full-screen selections (`w * h > 0.90`).
- **Staleness (`is_session_stale`):** Invalidates highlights when `HIGHLIGHT_TTL_MS` (`120_000 ms`) elapses or when monitor name/origin/dimensions change.
- **Classification:** Implemented, Built, Unit-Tested (`screen_intel::tests::converts_negative_origin_and_hidpi_scale`, `rejects_invalid_and_fullscreen_bboxes`, `detects_stale_session_on_ttl_or_monitor_change`).
