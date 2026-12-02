# 04 — Final Architecture (`jarvis-live-screen`)

## 1. Unified Four-Surface Native Wayland Model
1. **Full-Screen `LiveScreenLayer.qml` (one `PanelWindow` per active monitor via `Quickshell.screens`):**
   - `WlrLayer.Overlay`, `namespace: "aegis-live-layer"`, `WlrKeyboardFocus.None`, `mask: Region { width: 0; height: 0 }` in passive mode.
   - Hosts the **dither/LED Sidekick character**, **contextual speech/thought/tool bubbles**, **live visual primitives** (`highlight`, `frame`, `circle`, `ring`, `point`, `underline`, `arrow`, `connect`, `num`, `label`, `spotlight`, `card`, `progress`), and **interactive screen selection stroke canvas** (only when `selection_mode` is armed).
2. **Interactive Conversational Popup (`?surface=compact`, `460x420`):**
   - Bounded Tauri window for typed prompts, follow-up history, and approvals without making the full-screen overlay intercept desktop input.
3. **Command Centre (`?surface=main` / `?surface=expanded`):**
   - Full workspace & settings UI, separate from the live overlay.
4. **Single Authority (`127.0.0.1:8770`) & Single Native Host (`aegis-desktop` + `aegis-sidecar.mjs`):**
   - `PresenceManager` in Rust remains the single source of truth for presence, bubble, tool, cursor, and selection state.
   - `ScreenIntelState` in Rust owns multi-monitor geometry, `ShotMap` coordinate grounding, closed-loop validation, and `/tmp/opencode/aegis-overlay-state.json`.
