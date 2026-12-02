# 07 — Conversational Popup Surface (Surface B)

## 1. Tauri Compact Window
- Window label `"compact"`, URL `?surface=compact`, size `460x420`, `always_on_top(true)`, close-to-hide (`CloseRequested` hides `"compact"` and updates `PresenceManager::set_popup_visible(false)`).
- Tauri commands exposed: `presence_get`, `presence_set` alongside existing `sidecar_call`, `audio_*`, `screen_*`, `portal_*`, `hyprland_*`, `os_*`.
- Events emitted by native host: `"presence-state"`, `"audio-level"`, `"audio-event"`, `"ctl-action"`, `"screen-highlights"`, `"conversation-interrupted"`.
