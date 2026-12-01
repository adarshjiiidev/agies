# VISUAL_ACCEPTANCE — AEGIS 2.4.1 Jarvis parity

## Screenshots (captured, not mocked)
- `screenshots/jarvis-home.png` — original Jarvis home (FastAPI root `/`, 1440x900, headless Chrome).
- `screenshots/aegis-jarvis-home.png` — AEGIS integrated frontend (`/aegis-rc1/`, 1440x900, headless Chrome).
- `screenshots/overlay-compact.png` — live Quickshell overlay compact surface on Wayland (`grim -o eDP-1`).
- `screenshots/overlay-expanded.png` — expanded overlay with Jarvis nav tiles.

## Comparison findings
Both full-UI screenshots share: `#051214` deep background, `#071a1c` panels, Doto headings, Martian Mono body, mint accent `#78ffe2`, LED dot-grid, square/pixel-framed controls, left navigation with active LED frame. AEGIS adds the governed workspaces (agents, robotics, forge, diagnostics, approvals) without replacing Jarvis's avatar/orb, ask bar or navigation pattern.

Overlay: original generic blue `#58a6ff` panel replaced with Jarvis wordmark, mint LED orb, dot grid, teal framed ask input and the same nav names/tokens as the full UI. Expanded surface uses higher opacity for legibility. Compact panel top-right, transparent, always-on-top.

Changes made after visual inspection: compact width raised to 360px (status no longer clipped), abbreviated `Presence · healthy`, expanded panel opacity 0.97, favicon added, inherited rounded controls normalized to square corners.

## Honest limits
- Physical click-through / focus behavior not verified (`MANUAL_VERIFICATION_REQUIRED`).
- Original Jarvis canvas animations are visual references; the AEGIS orb is a new Canvas implementation using the same LED-globe idea, not byte-identical JS.
- No native Tauri webview screenshot acceptance in this phase.
- No claim that every decorative Jarvis animation is reproduced; motion respect `prefers-reduced-motion`.
