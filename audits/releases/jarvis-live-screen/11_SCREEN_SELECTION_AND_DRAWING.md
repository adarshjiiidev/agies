# 11 — Screen Selection & Drawing

## 1. Closed-Loop Selection Pipeline
- `LiveScreenLayer.qml` samples pointer points (`d >= 2 px`, capped at `600` points) and draws a live `#78ffe2` stroke on `strokeCanvas`.
- On mouse release, points are serialized to `/tmp/opencode/aegis-selection-points.json` (`0600`) and submitted via `--ctl screen-submit` to `screen_submit_selection`.
- `screen_intel::classify_and_validate_loop` enforces:
  - `points.len() >= 8`, finite coordinates
  - `path_length >= 110.0` px
  - `endpoint gap <= 40.0` px
  - `bbox >= 26.0 x 26.0` px
  - Shoelace enclosed area `>= 0.30 * w * h` (rejects lines, zigzags, and tiny scribbles)
  - Pads valid selection (`+24` px, minimum `240x160`), clipped to target monitor bounds (including negative origins).
