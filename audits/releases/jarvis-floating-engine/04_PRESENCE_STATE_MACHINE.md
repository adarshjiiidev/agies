# 04 — Presence State Machine

## 1. Implementation
- File: `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/presence.rs`
- Managed state in `main.rs`: `.manage(presence::PresenceManager::default())`

## 2. States (`SidekickPresence`)
`hidden`, `appearing`, `idle`, `summoned`, `listening`, `transcribing`, `thinking`, `tool_running`, `screen_analyzing`, `speaking`, `waiting_for_user`, `leaving`, `error`.

## 3. Generation Guards & Transitions
- Every state transition (`summon`, `dismiss`, `set_presence`, `set_popup_visible`, `try_auto_hide`) increments `SidekickState.generation` monotonically.
- `try_auto_hide(expected_gen, idle_timeout_ms, now)` refuses to hide if `generation != expected_gen`, if any active work flag (`working`, `listening`, `speaking`, `waiting_for_approval`, `pinned`, `popup_visible`) is true, or if `now - last_activity_at_ms < idle_timeout_ms`.
- Every transition atomically writes `/tmp/opencode/aegis-presence-state.json` (`0600` permissions) and `main.rs` emits `"presence-state"` to Tauri webviews.
