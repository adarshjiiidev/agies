# 12 — Work Timeline & Streaming

- `App.tsx` renders bounded, sanitized `agent.*` events in `Work`, streamed deltas in `Chat`, and full approval metadata (`tool`, `risk`, `resource`, `destination`, `visibility`, `consequence`, `Approve Once`, `Deny`) in the Approval Card.
- `sidecar.rs` mirrors `agent.*` events to `PresenceManager` (`Thinking`, `ToolRunning`, `WaitingForUser`, `Idle`, `Error`).
