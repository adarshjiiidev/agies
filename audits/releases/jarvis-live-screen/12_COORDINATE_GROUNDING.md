# 12 — Coordinate Grounding

## 1. Explicit Coordinate Types & Transforms
- `screen_intel.rs` maintains strict separation between `PixelRect`, `NormalizedRect`, `LogicalRect`, `MonitorGeometry`, and `ScreenGeometry`.
- Modeled after upstream `pointing.mjs`, `screen_intel.rs` implements:
  - `shot_fits(rect_w, rect_h, img_w, img_h)` (rejects >2% aspect mismatch)
  - `shot_map(mon, img_w, img_h, norm1000)`
  - `to_screen(map, x, y)`
  - `snap_rect(rect, candidates)` (area ratio `0.4..2.5` & IoU `> 0.35`)
- Stale captures (`> 120_000 ms` TTL or changed monitor origin/size) are rejected by `is_session_stale` and client-side in `LiveScreenLayer.qml`.
