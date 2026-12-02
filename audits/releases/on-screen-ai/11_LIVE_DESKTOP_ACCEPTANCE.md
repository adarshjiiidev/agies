# 11 — Live Desktop Acceptance

- **Active Hyprland Session:** `WAYLAND_DISPLAY=wayland-1`, `eDP-1` (`1920x1080` at `(0,0)`, `scale: 1`).
- **Installed Native Companion:** `aegis-native-companion.service` running (`Main PID: 26557 aegis-desktop`, sidecar `PID: 26592 node aegis-sidecar.mjs`).
- **Live Desktop OCR:** Verified against live `eDP-1` desktop (`1920x1080`, `383` Tesseract TSV tokens, ephemeral cleanup verified).
- **Live Quickshell Layers:** Verified `aegis-jarvis-overlay` (Surface A) and `aegis-highlight-layer` (Surface B) mapped in `hyprctl layers -j`.
- **Manual Physical Checks Required (`MANUAL_VERIFICATION_REQUIRED`):**
  1. Interactive `org.freedesktop.portal.Screenshot` user dialog click.
  2. Physical pointer click-through verification on `aegis-highlight-layer` over live browser/terminal/editor windows (`apps/overlay/tests/clickthrough-manual-test.md`).
- **Semantic Vision Provider:** `NOT_VERIFIED_PROVIDER_NOT_CONFIGURED` (Gemini disabled by eligibility policy; `LOCAL_INFERENCE_ENABLED=false`).
