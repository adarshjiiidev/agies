# 11 — Streaming UI (`App.tsx` Compact Surface)

- `App.tsx` (`?surface=compact`) subscribes to Tauri `"agent-event"` emitted by `sidecar.rs` when `aegis-sidecar.mjs` emits `agent.*` events.
- `sidecar.rs` simultaneously updates `PresenceManager` (`Thinking`, `ToolRunning`, `WaitingForUser`, `Idle`, `Error` + live `thought`/`tool` bubble) so `LiveScreenLayer.qml` reflects agent state on the desktop.
- Displays streamed `JARVIS (STREAMING)` text, inline `APPROVAL REQUIRED` (`Approve Once` / `Deny`), `Work` tab live event timeline, and `Settings` tab `Hermes Runtime` capability status.
- `Hide` hides the compact window without cancelling active runs; `Stop` invokes `hermes.run_stop`.
