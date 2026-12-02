# 02 — AEGIS Surface Audit

| Surface | Existing File(s) | Current Role | Gap Addressed in This Phase |
| --- | --- | --- | --- |
| **Surface A — Sidekick Presence** | `apps/overlay/src/AegisOverlay.qml` | Combined compact/expanded QML panel | Add dedicated lightweight `SidekickPresence.qml` orb driven by `/tmp/opencode/aegis-presence-state.json` |
| **Surface B — Conversational Popup** | `apps/aegis-2.4.0-rc1/src/App.tsx` (`?surface=compact`), `main.rs` | `460x420` floating Tauri window | Connect to `PresenceState` machine (`presence_get`, `presence_set`, generation guards, `summon`/`dismiss`/`panel`/`screen`/`clear` ctl ops) |
| **Surface C — Full-Screen Visual Stage** | `apps/overlay/src/HighlightLayer.qml` | Passive click-through highlight boxes | Already `WlrLayer.Overlay`, `WlrKeyboardFocus.None`, `mask: emptyRegion`; add target rings & callouts |
| **Surface D — Workspace / Settings** | `App.tsx` (`?surface=main`, `?surface=expanded`) | Full Jarvis Command Centre | Opened via tray or popup `Expand` |
