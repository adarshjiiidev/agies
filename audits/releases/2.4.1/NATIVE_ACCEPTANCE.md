# NATIVE_ACCEPTANCE — AEGIS 2.4.1

## Packaging (verified produced)
AppImage + `.deb` exist + readable ELF; restrictive CSP; narrow allowlisted IPC; no arbitrary shell to webview; no token to webview; secure communication with FastAPI; temp profile; **not replacing Jarvis launcher; not auto-installing.** 
## Base-path nuance FIXED
Tauri `frontendDist`→`dist-tauri`, `beforeBuildCommand` `AEGIS_BASE=/ npm run build -- --outDir dist-tauri`; separate `dist` (FastAPI `/aegis-rc1/`). Tauri `dist-tauri` base=`/`. 
## Launch test (executed)
AppImage `--appimage-extract-and-run --no-sandbox`, temp `XDG_*`, live Wayland: **started + ran until timeout; no app errors printed; killed.** 
## NOT claimed
**Webview content not programmatically verified** (no CDP/inspector capture); notifications not verified; window lifecycle not fully; **not installing.** 
## MANUAL_VERIFICATION_REQUIRED (exact launch + checks)
```
cd /home/adarshjii/Projects/agies
APPIMG="apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/target/release/bundle/appimage/AEGIS Personal Intelligence & Engineering OS_2.4.0_amd64.AppImage"
"$APPIMG" --appimage-extract-and-run    # graphical session; AEGIS on 127.0.0.1:8770
```
Verify: webview loads app (base `/`); auth against 127.0.0.1:8770 (login; no token in webview); API loopback; window; notifications; CSP; IPC narrow; logs redacted; no Jarvis replacement; no config overwrite. 
