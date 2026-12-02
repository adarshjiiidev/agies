# 06 — Multi-Monitor Runtime

## 1. Monitor Geometry Pipeline
- `screen_intel.rs` replaces single-monitor assumptions with `parse_monitor_value`, `all_monitors_geometry()`, and `monitor_by_name(name)`.
- Supports negative monitor origins (e.g. `DP-1` at `x = -1920`) and distinct HiDPI scale factors (`scale.max(0.25)`), verified by `converts_negative_origin_and_hidpi_scale` and `closed_loop_selection_accepts_circle_and_rejects_line`.
- `LiveScreenLayer.qml` creates one `PanelWindow` per `Quickshell.screens` entry and converts global `logical_bbox` and `cursor_x`/`cursor_y` into monitor-local coordinates by subtracting `modelData.x` / `modelData.y`.
- Stale capture sessions are rejected in `is_session_stale` whenever monitor geometry or origin changes.
