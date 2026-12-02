# 19 — Resource & Reliability

## 1. Idle & Active Resource Discipline
- `LiveScreenLayer.qml` stops `animTimer` completely when `!shouldAnimate` (hidden, idle, or paused over fullscreen apps), keeping idle animation CPU at zero.
- `main.rs` cursor/fullscreen watcher sleeps `1500ms` when `visible == false`, and `450ms` only when `visible == true`, updating `PresenceManager` only on `>= 6px` cursor delta.
- All temporary selection files, overlay state JSONs, and captures use `0700`/`0600` permissions and symlink checks.
- `SidecarState`, `AudioState`, and `PresenceManager` cleanly stop/dismiss on `RunEvent::Exit`.
