# 13 — Real Desktop Tests

Executed on **2026-12-02** in live Hyprland/Wayland (`WAYLAND_DISPLAY=wayland-1`, `eDP-1` `1920x1080`):

1. **Single-instance `--ctl` toggle & floating window:** `--ctl toggle` opened `AEGIS Jarvis — Companion` (`floating: true`, `pinned: true`, `[460, 420]`, PID `36468`); second `--ctl toggle` hid it; rapid toggles kept `aegis-desktop count: 1`, `sidecar count: 1`.
2. **Hyprland `ALT+space` binding:** Verified in `hyprctl binds -j` (`(8, 'space', 'HL.Dispatcher(exec_cmd)', '57')`).
3. **Live Desktop Capture & OCR:** `grim -o eDP-1` -> `1920x1080` PNG -> `tesseract` recognized `383` word tokens -> ephemeral PNG unlinked.
4. **Live Quickshell Layer-Shell:** `quickshell -p apps/overlay/src/AegisOverlay.qml` -> `hyprctl layers -j` confirmed `aegis-jarvis-overlay` & `aegis-highlight-layer`.
5. **Interactive Portal Dialog & Multi-App Physical Click-Through:** `MANUAL_VERIFICATION_REQUIRED` for human keypress/pointer clicks across browser, terminal, editor, file manager, and settings.
