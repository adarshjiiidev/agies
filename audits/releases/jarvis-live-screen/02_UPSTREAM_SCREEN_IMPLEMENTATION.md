# 02 — Upstream Screen Drawing, Selection & Coordinate Implementation

**Pinned Reference:** `/home/adarshjii/Projects/jarvis-upstream` (`af7465f849d64f9bfffef4519e50ca0d4670e23e`).

## 1. Dual-Canvas Presentation Engine (`showcase/jarvis/ink.js`, `ink3d.js`)
- **Dual Canvas:** Base canvas `V` (glass chrome, dark rim `EDGE`, typography) + lit canvas `Lc` (glowing ink), composited with `blur(4*DPR)` at `alpha=0.75`. Allocates canvases on demand and frees (`1x1`) when `marks` empties.
- **Primitives:** `point`, `target`/`hover` (with click/hover `waitFor`), `ring`, `circle`, `rect`, `frame`, `underline`, `strike`, `check`, `cross`, `connect`, `trace`/`curve` (Catmull-Rom + wobble), `line`, `arrow`, `num` (numbered badge), `label` (`nameSpot` overlap minimization), `write`, `scroll`, `highlight`, `spotlight` (evenodd dark scrim with 4x4 Bayer dithered falloff), and `CARDS_DRAW` (up to 4 unpinned cards with pin/save/resize/close).
- **Lifecycle:** Paced against speech/text rate, pointer-hover-deferred `fadeLater`, `stale()` fades non-pinned marks on window/page change, `Esc` clears all.

## 2. Coordinate Grounding & Stale Rejection (`showcase/tauri/sidecar/{draw.mjs,marks.mjs,pointing.mjs,tools.mjs}`)
- **`pointing.mjs`:**
  - `shotMap([x, y, w, h], imgW, imgH, scale)` computes explicit `{origin, sx, sy, size, scale}` (`norm1000` or `pixels`).
  - `toScreen(map, x, y)` converts image coordinates to global logical screen coordinates.
  - `shotFits(rect, imgW, imgH)` rejects >2% aspect ratio mismatch (`{unmapped: true}`).
  - `snapRect(rect, controls)` matches accessibility/OCR boxes with area ratio `0.4..2.5` and IoU `> 0.35`.
  - `rematch(expected, fresh, id)` verifies role + label before interaction.
  - `shotProblem(shot, turn)` rejects missing, `unmapped`, `used`, wrong-window, or stale-turn captures.
- **`watchStale` (`tools.mjs`):** Polls active window/page every 1.5s and emits `ink_stale` + clears parts on context switch.

## 3. Native macOS Screen Selection & Capture (`voice/{ink.swift,screens.swift,buddy.swift,wave.swift}`, `shared/shot.swift`)
1. Per-screen borderless nonactivating `InkPanel` (`ignoresMouseEvents=true`, ordered out when empty).
2. Armed by deliberate highlight chord (`⌃⌘`), 60 Hz display tick starts stroke after `6 pt` movement and ends after `0.35s` pause.
3. `InkStroke` filters jitter (`d < 2`), smooths (`0.65`), and tapers width inversely with speed.
4. `Loop.closing(pts, gap)` requires `pts.count >= 8`, path length `>= 110 pt`, endpoint gap `<= 22 pt` (`39.6 pt` on stroke end), bounding box `>= 26x26 pt`, and shoelace polygon fill `>= 0.3 * w * h` (rejecting lines/scribbles).
5. Valid closed loop snaps, fades older closed loops, pads bounding box by `48 pt` (min `320x220`), waits `60ms` for pill hide, captures via `ScreenCaptureKit` (`SCScreenshotManager.captureImage`) excluding own PIDs except `InkPanel`, and deletes temp PNG after assistant handoff or 2s timeout.
6. `screens.swift` rebuilds display panels when `screensChanged` detects non-empty topology changes.
