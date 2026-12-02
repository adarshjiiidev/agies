# 06 — Tray and Lifecycle

- **Tray Menu (`build_tray` in `main.rs`):**
  - `Toggle Companion (Alt+Space)` -> `toggle_compact`
  - `Open AEGIS Workspace` -> `show_surface("main")`
  - `Clear Screen Highlights` -> `screen_highlight_clear`
  - `Expanded Workspaces` -> `show_surface("expanded")`
  - `Restart Sidecar` -> `sidecar_restart`
  - `Quit AEGIS` -> `sidecar::stop_sidecar` + `app.exit(0)`
- **Close-to-Hide:** `WindowEvent::CloseRequested` on `"main"` or `"compact"` hides the window and calls `api.prevent_close()` so tray and `Alt+Space` remain active without killing the sidecar.
- **Shutdown:** `RunEvent::Exit` stops audio playback/capture, stops the Node sidecar, and removes `$XDG_RUNTIME_DIR/aegis-companion.sock`.
