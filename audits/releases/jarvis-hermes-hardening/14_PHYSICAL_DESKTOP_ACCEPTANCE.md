# 14 — Physical Desktop Acceptance

- **Verified programmatically against live services:**
  - `aegis-native-companion.service`: `active` (PID `40009`).
  - `aegis-hermes-gateway.service`: `active` (`127.0.0.1:8642`).
  - `--ctl summon`, `--ctl dismiss`, `--ctl status` succeeded on PID `40009`.
  - Protected services `aegis.service` (`8765`, PID `1099`) and `aegis-2.4.0-rc1.service` (`8770`, PID `1098`) untouched.
- **Manual Desktop Verification Required (`MANUAL_VERIFICATION_REQUIRED`):**
  - Physical mouse clicks on Chat/Memory/Work/Settings/Expand/Hide/Stop/Approve Once/Deny, physical `Alt+Space`, physical live Trade Bharat clone approval click, and physical Wayland click-through over live apps require human interaction on the desktop.
