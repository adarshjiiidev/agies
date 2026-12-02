# 07 — Sidekick Character Engine

## 1. Dither / LED Rendering in QML
- Ported the upstream 4x4 Bayer LED dither aesthetic (`10-dither.js`, `12-sidekick.js`) into `LiveScreenLayer.qml`'s `ditherCanvas` (`16x16` matrix at `4x4` px cells = `64x64` px, 5-stop cyan/teal Jarvis palette, solid expressive eyes).
- Responds in real time to `PresenceManager` states (`summoned`, `listening` with live `rms_level`, `transcribing`, `thinking`, `tool_running`, `screen_selecting`, `drawing`, `screen_capturing`, `screen_analyzing`, `screen_explaining`, `speaking`, `waiting_for_user`, `awaiting_screen_input`, `paused`, `error`).
- Animation timer (`120ms`) runs only when `shouldAnimate` is true and stops completely when idle or hidden.
