# AEGIS Native Desktop, Always-Floating Transparent Overlay & Gemini Interactions API — Release Verification Report

## 1. Environment & Runtime Inspection
- **Kernel & Container Runtime**: Linux `4.19.0` (gVisor container workspace), Node.js `v22.22.0`, TypeScript / Express / Vite server on `http://0.0.0.0:3000`.
- **Port 8765 Protection**: Confirmed via `ss -ltnp` that port `8765` is completely untouched; AEGIS Unified API & UI run on port `3000`.
- **Display Session Disclosure**: Inside this headless container environment, `WAYLAND_DISPLAY` is not attached to a physical GPU compositor. Therefore:
  1. We built and installed the real native Wayland/Quickshell layer-shell QML surface (`apps/overlay/src/aegis-overlay.qml`) and Python Wayland/HTTP controller (`apps/overlay/src/aegis-overlay-gtk.py`), plus user-level launchers in `~/.local/bin/`.
  2. We also rendered the interactive **Always-Floating Transparent AEGIS Overlay** directly inside the live desktop workspace on `http://localhost:3000` and verified it in headless Chromium via `playwright-cli`.

## 2. Installed Native User-Level Desktop Artifacts (`./bin/aegis install`)
- `~/.local/bin/aegis` (Unified CLI: `install`, `desktop`, `overlay`, `gemini`, `doctor`, `status`, `backup`, `restore`)
- `~/.local/bin/aegis-desktop` (Desktop window launcher)
- `~/.local/bin/aegis-overlay` (Wayland/Quickshell & HTTP overlay controller)
- `~/.local/share/applications/aegis.desktop` (XDG Desktop Entry)
- `~/.local/share/icons/hicolor/scalable/apps/aegis.svg` (Scalable SVG icon)
- `~/.config/systemd/user/aegis.service` & `~/.config/systemd/user/aegis-overlay.service`

## 3. Always-Floating Transparent Overlay & Click-Through Verification
- **Wayland Layer-Shell Architecture (`apps/overlay/src/aegis-overlay.qml`)**:
  - Uses `WlrLayershell.namespace: "aegis-overlay"`, `WlrLayershell.layer: WlrLayer.Overlay`, `exclusiveZone: 0`.
  - Uses `mask: Region { item: overlayWindow.clickThrough ? emptyClickThroughItem : interactiveCard }` so that when `clickThrough = true`, `wl_surface.set_input_region` receives an empty `0x0` region (`waylandInputRegionMode = "EMPTY_CLICK_THROUGH_REGION"`), allowing all pointer events to pass directly to underlying windows.
- **Interactive Web Desktop Verification (`src/components/AegisFloatingOverlay.tsx`)**:
  - Verified translucent glass opacity slider (`30%–100%`) and presets (`45%`, `78%`, `95%`).
  - Verified Compact, Expanded Gemini Chat, and Full Layer-Shell Inspector modes.
  - Verified Click-Through Mode (`pointer-events-none` on the overlay container when `clickThrough=true`) and confirmed that clicks pass directly through to underlying workspace buttons, and that Interactive Mode is immediately recovered via the Ryoku Top Bar `CLICK-THROUGH ON · Recover (Alt+Shift+C)` button, `Alt+Shift+C` shortcut, or `aegis overlay interactive`.

## 4. Google Gemini Interactions API (`@google/genai`) Verification
- **Zero API Key UI Compliance**: No input fields or forms for API keys exist anywhere in the frontend UI.
- **Server-Side SDK Integration (`server.ts`)**:
  - Uses `import { GoogleGenAI } from '@google/genai'` initialized with `process.env.GEMINI_API_KEY` and `httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }`.
  - Supports `ai.interactions.create` with `'gemini-4-hydrogen'` (default) and `'gemini-3.1-flash-lite'`, including real SSE streaming (`POST /api/aegis/gemini/stream` emitting `interaction.created`, `step.start`, `step.delta`, `step.stop`, `interaction.completed`).
  - Strictly enforces AEGIS L3 privacy policy: `P0` Local-Only requests are blocked from external cloud egress with a signed L5 `DENIED` audit event; when `process.env.GEMINI_API_KEY` is not set in the container environment, `/api/aegis/gemini/status` truthfully reports `NOT_CONFIGURED` and `/api/aegis/gemini/interact` & `/stream` gracefully route via the local P0 responder.
