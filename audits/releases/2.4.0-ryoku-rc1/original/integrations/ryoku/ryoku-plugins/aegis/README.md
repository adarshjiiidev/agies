# AEGIS Ryoku Quickshell Bar Plugin (`aegis`)

## Purpose
Displays live AEGIS L1–L6 status, current mission, pending L5 approval count, capture activity, emergency stop trigger, and quick launcher for the primary Jarvis-derived AEGIS interface.

## PluginKit Rule Compliance (R1–R11)
- **R1 Place**: Scaffolded for `~/Documents/ryoku-plugins/aegis/` and validated via `ryoku plugin validate`.
- **R2 Shape**: `manifest.json`, `service/Main.qml`, `content/Widget.qml`, `content/Panel.qml`, `README.md`, `LICENSE`.
- **R3 Id**: `aegis` (lowercase alphanumeric).
- **R4 Imports**: Strictly uses `QtQuick`, `QtQuick.Layouts`, `Quickshell`, `Quickshell.Io`, and `Ryoku.PluginKit`.
- **R5 Settings**: Declared in `metadata.settings` (`pollIntervalMs`, `showMissionTitle`, `rashinMode`).
- **R6 Commands**: Declares `curl` and `xdg-open` in `dependencies.commands`; zero `sudo`/`doas`/`su`.
- **R7 Network**: Only talks to loopback `127.0.0.1:3000` and `127.0.0.1:8765`.
- **R8 Files**: Writes zero files outside `pluginApi.stateDir`.
- **R9 Shell**: Uses argv arrays in `Process.command`; zero `sh -c` string interpolation.
- **R10 Secrets & Binaries**: Zero tokens, compiled binaries, or symlinks.
- **R11 Honesty**: `official: false`, full author attribution and capability disclosure.
