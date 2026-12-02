# 01 — Native Architecture & Layer Ownership

AEGIS enforces strict separation of concerns with a single governance authority:

| Layer | Implementation | Owns | Explicitly Does NOT Own |
| --- | --- | --- | --- |
| **1. Native OS Host** | Tauri v2 + Rust (`apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/main.rs`, `sidecar.rs`) | App lifecycle, tray (`build_tray`), windows (`main`, `compact`, `expanded`), global shortcut (`Ctrl+Alt+Shift+A`), notifications, sidecar supervision, graceful shutdown | Identity, permissions, memory DB, arbitrary shell execution |
| **2. Jarvis Assistant Runtime** | Node.js stdio sidecar (`apps/aegis-2.4.0-rc1/apps/desktop/sidecar/aegis-sidecar.mjs`) | Line-delimited JSON stdio protocol, tool catalog (`TOOLS`), request correlation, cancellation (`AbortController`), FastAPI client via `0600` token | Final authorization, local models, TCP listeners, privileged OS actions |
| **3. AEGIS Governance Authority** | FastAPI (`apps/api/aegis_api/`, `apps/api/aegis_rc1_adapter.py`, `apps/api/jarvis_governance.py`) on `127.0.0.1:8770` | Identity, authentication, SafeFS, approvals, execution leases, L4 memory authority, audit chain, Cloud AI Gateway | Direct Wayland/Hyprland windowing |
| **4. OS Adapters** | Rust allowlisted adapter (`apps/aegis-2.4.0-rc1/apps/desktop/src-tauri/src/native.rs`) | Read-only Hyprland IPC (`hyprctl`), `/proc/meminfo` + `/sys/class/power_supply` + `df`/`uname`, allowlisted app launch, `notify-send`, consent-gated `grim` | Unrestricted shell, `uinput`/XTest click/type (`blocked`) |
| **5. UI & Presentation** | React + Vite (`apps/aegis-2.4.0-rc1/src/App.tsx`) | Full Jarvis Command Centre, `?surface=compact` companion, `?surface=expanded` workspaces | Credentials, direct OS execution |
| **6. Floating Desktop Surface** | Quickshell QML (`apps/overlay/src/AegisOverlay.qml`, `JarvisTheme.qml`) | Optional transparent floating overlay (disabled until manual verification) | Governance or background execution |
