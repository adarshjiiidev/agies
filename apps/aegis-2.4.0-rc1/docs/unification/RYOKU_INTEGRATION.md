# Ryoku Linux, Hyprland & Quickshell Native Integration Guide

## 1. Ryoku Architecture & Rashin/Prowl Ownership Matrix

Per `/tmp/aegis-sources/ryoku-reference/docs/rashin.md` and `docs/plugins.md`, Ryoku `1.1.0` includes:
- **Quickshell Desktop + `Ryoku.PluginKit`**
- **Compositor Providers (`Hyprland`, `Niri`, `Wayfire`)**
- **Rashin (Optional Agent OS) + Prowl (Model Gateway & Code Index)**

### Explicit AEGIS vs. Rashin/Prowl Ownership Matrix

| Feature | AEGIS Unified Platform | Ryoku Rashin / Prowl | Integration Behavior |
| :--- | :--- | :--- | :--- |
| **Executive Planner & L5 Governance** | **Canonical Authority** | Adapter / Reference Only | Never replaced; all mutating desktop/file actions require AEGIS L5. |
| **Mission & Task State** | **Canonical Authority** | External Session Metadata | Rashin sessions (if enabled) appear as read-only external harnesses. |
| **Memory & Provenance** | **Canonical Policy (L4)** | Optional Data Source | Unreviewed external notes never auto-promote to trusted memory. |
| **Model Routing (L3)** | **Canonical Policy** | Optional Local Gateway Adapter | Prowl can be enabled as a local provider behind AEGIS P0/P1 privacy checks. |
| **Code Search & Graph** | **Canonical Graph API** | Optional Prowl Index Backend | Prowl index queries are wrapped with AEGIS provenance metadata. |
| **Shell Bar UI** | **AEGIS Quickshell Plugin (`aegis`)** | Native Host Shell | Installed via `ryoku plugin add`, never hand-copied into `~/.config/quickshell/`. |

---

## 2. Supported Quickshell Plugin Lifecycle (`integrations/ryoku/ryoku-plugins/aegis/`)

Our plugin strictly satisfies all 11 Ryoku PluginKit rules (`R1`–`R11`):
```bash
# 1. Scaffold in user documents plugin workspace (R1)
ryoku plugin new aegis --bar

# 2. Validate manifest, QML imports, network declarations, and static security (R1-R11)
ryoku plugin validate integrations/ryoku/ryoku-plugins/aegis

# 3. Install through Ryostore transaction and enable on Quickshell bar
ryoku plugin add integrations/ryoku/ryoku-plugins/aegis --bar --yes
```

---

## 3. Hyprland IPC & Compositor Safety Boundary

- Uses short-lived socket requests conceptually mapped to `$XDG_RUNTIME_DIR/hypr/$HYPRLAND_INSTANCE_SIGNATURE/.socket.sock` (`clients`, `workspaces`, `monitors`, `activewindow`).
- **Allowlisted Actions Only**: `focusWindow`, `switchWorkspace`, `moveWindowToWorkspace` (requires L5 approval), `captureScreenRegion` (requires explicit user capture consent + L5 approval).
- **Hard Bans**: Raw `hyprctl dispatch exec`, `eval`, arbitrary compositor plugin `.so` loading, or unconsented screen/input capture are permanently blocked.
