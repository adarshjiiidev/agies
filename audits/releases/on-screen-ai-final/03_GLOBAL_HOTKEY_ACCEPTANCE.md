# 03 — Global Hotkey Acceptance (`ALT+SPACE`)

- **Registered Hyprland Binding (`hyprctl binds -j`):** `(8, 'space', 'HL.Dispatcher(exec_cmd)', '57')` (`modmask = 8` = `ALT` + `space` -> `~/.local/bin/aegis-native-companion --ctl toggle`).
- **Automated Live `--ctl` Acceptance (2026-12-02):**
  - `--ctl status` -> `{"compact_visible":false,"main_visible":true,"ok":true,"pid":36468}`
  - `--ctl toggle` -> `{"action":"shown:compact","ok":true}`; `hyprctl clients -j` confirmed `('AEGIS Jarvis — Companion', True, True, [460, 420], 36468)` (`floating: true`, `pinned: true`).
  - `--ctl toggle` -> `{"action":"hidden:compact","ok":true}`.
  - Rapid repeat toggles -> `aegis-desktop count: 1`, `sidecar count: 1`.
- **Classification:** `PASS_AUTOMATED_TESTED` for `--ctl` socket toggle + `hyprctl binds -j` registration; **physical keyboard press (`ALT+SPACE`)** from browser/terminal/editor is `MANUAL_VERIFICATION_REQUIRED` for the user's hands-on check.
