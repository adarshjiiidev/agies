# 00 — Baseline Audit (On-Screen AI & Floating Visual Intelligence)

- **Inspected Branch / Commit:** `feature/native-os-capability-completion` @ `550223db` (new branch `feature/on-screen-ai-visual-intelligence` created from `550223db`)
- **Backup Bundle:** `~/.aegis-integration-backups/on-screen-ai-*/agies.bundle` (64 MiB)
- **Active Services Verified:**
  - `aegis.service` (`127.0.0.1:8765`, PID 1044): **active** (protected, untouched)
  - `aegis-2.4.0-rc1.service` (`127.0.0.1:8770`, PID 1043): **active** (protected, untouched)
  - `aegis-native-companion.service` (`aegis-desktop` + `aegis-sidecar.mjs`): **active**
- **Display Geometry Verified (`hyprctl monitors -j`):**
  - `eDP-1`: `1920x1080` at `(0, 0)`, `scale: 1`, `reserved: [0, 35, 0, 0]`, `focused: true`

## Capability Classification at Baseline

| Capability | Classification | Notes |
| --- | --- | --- |
| Tauri v2 Native Host + Sidecar | Implemented & Running | `main.rs`, `sidecar.rs`, `aegis-sidecar.mjs` |
| XDG Portal Screenshot (`portal.rs`, `portal_screenshot.py`) | Implemented, Not Wired to Highlight Pipeline | Captures PNG to `0700` `/tmp/opencode/aegis-captures/`, lacks PNG dimension parsing & monitor geometry binding |
| Tesseract TSV OCR (`portal.rs`) | Implemented, Partial | Extracts word `OcrWord` list & redacts secrets; lacks block/line grouping, capture ID binding, and deterministic search/error matching |
| Coordinate Grounding | Unavailable | No pixel-to-logical monitor coordinate converter or multi-monitor/negative-origin/DPI validation |
| Cloud AI Gateway (`apps/api/cloud_ai_gateway.py`) | Implemented, Provider Disabled | `gemini_eligible()` is `false`, `LOCAL_INFERENCE_ENABLED=false`, `RESTRICTED_CLASSIFICATIONS` includes `"screenshot"` |
| Floating Overlay (`apps/overlay/src/AegisOverlay.qml`) | Implemented, Inactive & Missing Highlight Layer | Has `PanelWindow` + `mask: emptyRegion/interactiveRegion` for companion, but no passive full-monitor highlight canvas (`Surface B`) or live IPC feed |
| Screen Command Router & Highlight Engine | Unavailable | Needs `screen.*` sidecar/Tauri commands, `HighlightTarget` schema, and Quickshell/Tauri highlight renderer |
