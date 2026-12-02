# 13 — Live Highlight Engine

## 1. Visual Primitives (`VisualElement` & `HighlightTarget`)
- `LiveScreenLayer.qml` renders both `highlights` (OCR-grounded `HighlightTarget` with target reticle rings and clamped `#N` badges) and `visuals` (`VisualElement` with `circle`, `ring`, `point`, `frame`, `rect`, `highlight`, `underline`, `label`, and `focus` spotlight backdrop).
- All elements are monitor-scoped, TTL-bounded, and cleared via `--ctl screen-clear` / `--ctl clear`.
- Idle CPU is zero when `shouldAnimate` is false (`animTimer.running == false`).
