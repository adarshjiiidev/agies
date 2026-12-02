# Native OS Companion — PLAN / TODO (live checklist)

Branch: `feature/native-os-companion-runtime`. Baseline backup: `~/.aegis-integration-backups/native-runtime-20261201T114215Z`. Upstream: `af7465f849d64f9bfffef4519e50ca0d4670e23e` (AGPL-3.0). RC1 + 8765 must remain untouched.

## Plan
1. Preserve baseline: branch, verified bundle backup, inspect state. **[done]**
2. Native host in Tauri v2/Rust: tray, main/compact windows, global shortcut, notifications, narrow OS commands, supervised sidecar, graceful shutdown. **[done — code + cargo test]**
3. Governed sidecar: JSONL stdio protocol, request/correlation IDs, health, timeouts, cancellation, tool discovery/catalog, untrusted tool results, FastAPI authority via 0600 token, no TCP. **[done — node --test]**
4. Frontend surfaces: compact companion with honest `provider_not_configured` + disabled controls; full/expanded Jarvis shell. **[done]**
5. Packaging: AppImage + .deb with sidecar resource. **[done — rebuilt successfully]**
6. Acceptance: launch in live Hyprland/Wayland, verify window/tray/sidecar/shortcut audit/crash recovery/graceful shutdown, ports, no wildcard, no secrets. **[done]**
7. Service/installer + rollback: user-level launcher/service prepared, not activated. **[done]**
8. Reports: all 16 required files under `audits/releases/native-os/`. **[done]**
9. Commit, final verification, honest gaps. **[done]**

## TODO checklist
- [x] Verify repo/services/upstream/backups.
- [x] Create branch + verified timestamped backup.
- [x] Implement Rust native host (`main.rs`, `native.rs`, `sidecar.rs`).
- [x] Implement Node sidecar + protocol tests.
- [x] Add compact companion surface to React app.
- [x] `cargo test` (13 tests) and `node --test` (1 integration test) pass.
- [x] `cargo-tauri build`: AppImage + .deb produced.
- [x] Live launch acceptance + crash recovery + graceful shutdown.
- [x] Verify 8765 untouched, 8770 loopback, no sidecar TCP, no secrets in logs.
- [x] Prepare (not activate) user-level launcher/service + rollback.
- [x] Write 16 reports.
- [x] Final commit + status.
