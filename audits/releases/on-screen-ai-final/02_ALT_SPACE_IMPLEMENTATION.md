# 02 — Alt+Space Implementation

- **Hyprland Configuration:** `~/.config/hypr/user.lua` (loaded last by `~/.config/hypr/hyprland.lua`; backed up to `~/.aegis-integration-backups/on-screen-ai-final-*/hypr/`).
- **Registered Binding:** `hl.bind("ALT + space", hl.dsp.exec_cmd((os.getenv("HOME") or "") .. "/.local/bin/aegis-native-companion --ctl toggle"))`
- **Floating Window Rule:** `hl.window_rule({ name = "float-aegis-companion", match = { title = "^AEGIS Jarvis — Companion$" }, float = true, pin = true, size = { "460", "420" }, center = true })`
- **Verification:** `hyprctl reload` exited `ok`; `hyprctl binds -j` confirms `(8, 'space', 'HL.Dispatcher(exec_cmd)', '57')` (`modmask = 8` = `ALT`).
