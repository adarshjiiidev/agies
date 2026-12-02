# 05 — Floating Companion UI (`?surface=compact`)

- **Source:** `apps/aegis-2.4.0-rc1/src/App.tsx` + `main.rs` (`show_surface("compact")`)
- **Native Window:** `460x420`, `always_on_top(true)`, `resizable(true)`, `center()`, floating & pinned across Hyprland workspaces via `float-aegis-companion` rule.
- **Controls:**
  - `Capture + OCR` (`screen_capture_and_ocr`)
  - Search/ask input + `Find` (`screen_find`)
  - `Errors` (`screen_highlight_errors`)
  - `Clear (<count>)` (`screen_highlight_clear`)
  - `Expand` (`open_surface("main")`)
  - `Hide` / `Escape` (`hide_surface("compact")`)
  - Honest `vision: provider_not_configured` status badge and grounded evidence list.
