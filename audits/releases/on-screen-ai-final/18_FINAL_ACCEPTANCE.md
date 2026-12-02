# 18 — Final Acceptance Matrix

| Requirement | Classification | Evidence |
| --- | --- | --- |
| Alt+Space binding | `PASS_AUTOMATED_TESTED` | Registered in live `hyprctl binds -j` (`modmask: 8, key: space`) |
| Alt+Space show & hide (`--ctl toggle`) | `PASS_AUTOMATED_TESTED` | Live `--ctl toggle` shows & hides `AEGIS Jarvis — Companion` (`floating: true, pinned: true`); physical keypress `MANUAL_VERIFICATION_REQUIRED` |
| Single instance | `PASS_AUTOMATED_TESTED` | `aegis-desktop count: 1`, `sidecar count: 1` after rapid toggles |
| Tray integration | `PASS_AUTOMATED_TESTED` | `build_tray` wired to `toggle_compact`, `show_surface`, `screen_highlight_clear`, `sidecar_restart`, `quit` |
| Native companion UI | `PASS_AUTOMATED_TESTED` | `?surface=compact` built & running in `aegis-desktop` (PID 36468) |
| Screen capture & OCR | `PASS_PHYSICALLY_VERIFIED` | Live `eDP-1` `1920x1080` + `383` Tesseract tokens; interactive portal dialog `MANUAL_VERIFICATION_REQUIRED` |
| Coordinate mapping & Highlight renderer | `PASS_AUTOMATED_TESTED` | `screen_intel::tests` + `HighlightLayer.qml` mapped in `hyprctl layers -j` |
| Click-through | `MANUAL_VERIFICATION_REQUIRED` | Passive `mask: emptyRegion` in QML; requires human pointer test |
| Semantic vision | `NOT_CONFIGURED` | Honest `provider_not_configured` (Gemini disabled by policy) |
| Privacy & Lifecycle | `PASS_AUTOMATED_TESTED` | Consent gate, `0600`/`0700` temp, redaction, immediate unlink, 0 orphan sidecars |
| Installation & Protected Services | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active; `8765` (PID 1044) & `8770` (PID 1043) untouched |
| Regression | `PASS_AUTOMATED_TESTED` | 29 Rust + 4 Node + 61 FastAPI + 20 Frontend tests pass |
| Rollback | `PASS_AUTOMATED_TESTED` | `scripts/aegis-native-os-rollback.sh` + backups in `~/.aegis-integration-backups/` |
