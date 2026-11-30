# AEGIS Native Release Packaging Directory (`packaging/release/`)

This directory holds native desktop builds generated during **Target B — Phase 13** on the local Ryoku Linux machine (`/home/adarshjii/Projects/agies`).

## Truthful Packaging Status

- **Target A (Google AI Studio Container):** `not_tested` / `blocked` — Target A runs in a cloud container without the Ryoku Arch/Wayland/WebKitGTK native toolchain. Source files (`apps/desktop/src-tauri/*`, `packaging/ryoku/aegis.desktop`, `packaging/systemd/*`) are verified and included in `AEGIS_EXPORT.zip`.
- **Target B (Local Ryoku Linux Machine):** Run `./scripts/target-b-install-ryoku.sh` after extracting `AEGIS_EXPORT.zip` into `/home/adarshjii/Projects/agies/handoff/incoming/AEGIS_EXPORT/`.

## Target B Build Notes (Arch / Ryoku glibc Compatibility)

Per [Tauri v2 AppImage documentation](https://v2.tauri.app/distribute/appimage/), AppImage does not bundle `glibc`. On Arch-based Ryoku Linux:
1. Prefer building the native binary directly on the target Ryoku machine (`cargo tauri build --bundles appimage` or binary install to `~/.local/bin/aegis-desktop-native`) so it links against the exact host `glibc` and `webkit2gtk-4.1`.
2. Verify the compiled artifact with `ldd` and record its SHA-256 in `audits/native-build-verification.md`.
