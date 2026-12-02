# 03 — AEGIS Runtime Audit

## 1. Active Native Host (`apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/`)
- **`main.rs`**: Compiled into `~/.local/bin/aegis-native-companion` (via `target/release/aegis-desktop`). Exposes `$XDG_RUNTIME_DIR/aegis-companion.sock` (`0600`), tray, `sidecar_call`, `audio_*`, `screen_*`, `portal_*`, `hyprland_*`, `presence_*`.
- **`presence.rs`**: `PresenceManager` with monotonic `generation` and `/tmp/opencode/aegis-presence-state.json` (`0600`).
- **`screen_intel.rs`**: `PixelRect`, `NormalizedRect`, `LogicalRect`, `MonitorGeometry`, `ScreenGeometry`, `CaptureSession`, `HighlightTarget`, `is_session_stale` (`120_000` ms TTL), `write_overlay_state` (`/tmp/opencode/aegis-overlay-state.json`).
- **`sidecar.rs`**: Stdio JSON-lines `node` child running bundled `sidecar/aegis-sidecar.mjs` (`conversation.mjs`, `screen_vision.mjs`, `second_brain.mjs`, `speech.mjs`, `mcp-supervisor.mjs`, `portal_screenshot.py`).

## 2. Active vs Historical Overlay Sources
- **Active:** `apps/overlay/src/{AegisOverlay.qml,JarvisTheme.qml,HighlightLayer.qml,SidekickPresence.qml}` (uses `/tmp/opencode/aegis-overlay-state.json` and `/tmp/opencode/aegis-presence-state.json`).
- **Historical (do not modify):** `apps/aegis-2.4.0-rc1/apps/overlay/` (pre-native-state-file HTTP polling prototype).

## 3. Vendored Jarvis Sources & AGPL Notices
- `apps/desktop/ui/showcase/jarvis/` and `apps/aegis-2.4.0-rc1/public/showcase/jarvis/` contain identical copies of the upstream JS modules (`10-dither.js`, `12-sidekick.js`, `agent.js`, `ink.js`, etc.).
- `Cargo.toml` declares `AGPL-3.0-only`; `native.rs` and `THIRD_PARTY_NOTICES.md` preserve attribution to `EricTechPro/jarvis` (`af7465f`).

## 4. Packaging & Rollback
- `scripts/aegis-native-os-install.sh` and `scripts/aegis-native-os-rollback.sh` manage `~/.local/bin/aegis-native-companion`, `~/.config/systemd/user/aegis-native-companion.service`, and `~/.local/share/applications/aegis-native-companion.desktop` with timestamped backups.
