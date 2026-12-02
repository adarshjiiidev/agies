# 20 — Remaining Limitations

1. **Physical Desktop Interaction (`MANUAL_VERIFICATION_REQUIRED`):** Physical mouse click-through, physical freehand circle-to-select gesture, and physical `Alt+Space` keypress require human desktop testing.
2. **Wayland Compositor Scope:** Global cursor coordinates rely on `hyprctl cursorpos -j` (Hyprland); on non-Hyprland Wayland compositors without cursor IPC, the sidekick remains at its safe station without cursor avoidance.
3. **RemoteDesktop Portal:** `org.freedesktop.portal.RemoteDesktop` is not exposed by the host portal backend.
4. **External STT/TTS:** Speech-to-text and text-to-speech providers remain `not_configured` (PipeWire audio capture works).
5. **Rust Dead-Code Warnings:** `ShotMap`, `shot_fits`, `shot_map`, `to_screen`, and `snap_rect` are unit-tested in `screen_intel::tests` and emit `dead_code` warnings in the release binary.
