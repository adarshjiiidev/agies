# 05 — Real Desktop Awareness (Hyprland / Wayland)

- **Implementation:** `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/native.rs` (`desktop_state()`, `system_state()`, `focus_window()`).
- **Active Window & Monitors (`desktop_state`):**
  - Reads `XDG_SESSION_TYPE` and `WAYLAND_DISPLAY`.
  - Executes `hyprctl activewindow -j` and `hyprctl monitors -j` via `run_narrow` with a 3000 ms timeout.
  - Degrades gracefully to `{"available":false}` / `[]` when Hyprland IPC is unavailable.
  - Does NOT capture screen contents or window pixel buffers automatically.
- **Window Focus (`focus_window`):**
  - Validates Hyprland window address strictly (`is_valid_window_address`: `0x` + ASCII hex digits only) before invoking `hyprctl dispatch focuswindow <address>`.
- **Application Launch (`launch_approved`):**
  - Restricted to `APP_ALLOWLIST` (`aegis`, `aegis-2.4.0-rc1`, `jarvis-aegis`, `kitty`, `firefox`, `google-chrome-stable`, `code`, `nautilus`) with no model-supplied arguments or shell interpolation.
- **System Telemetry (`system_state`):**
  - Reads `/proc/meminfo`, `/sys/class/power_supply/BAT0/capacity`, `df -Pk /`, and `uname -sr`.
