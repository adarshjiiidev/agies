#!/usr/bin/env bash
# ============================================================================
# AEGIS Target B — Non-Destructive User-Level Ryoku Installer, Upgrade & Rollback
# File: scripts/target-b-install-ryoku.sh
# Protects 127.0.0.1:8765 · Configures AEGIS on 127.0.0.1:8770
# Never deletes user memory or data during uninstall.
# ============================================================================
set -euo pipefail

ACTION="${1:-install}"
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AEGIS_PORT="${AEGIS_PORT:-8770}"

case "${ACTION}" in
  install|upgrade)
    echo "[AEGIS Ryoku Installer] Building production frontend bundle..."
    cd "${REPO_ROOT}"
    npm run build

    echo "[AEGIS Ryoku Installer] Installing user-level binaries & launchers (~/.local/bin)..."
    mkdir -p "${HOME}/.local/bin"
    mkdir -p "${HOME}/.local/share/applications"
    mkdir -p "${HOME}/.config/systemd/user"
    mkdir -p "${HOME}/.local/share/aegis/backups"

    ln -sf "${REPO_ROOT}/bin/aegis" "${HOME}/.local/bin/aegis"
    chmod +x "${REPO_ROOT}/bin/aegis"

    cp "${REPO_ROOT}/packaging/ryoku/aegis.desktop" "${HOME}/.local/share/applications/aegis.desktop"
    cp "${REPO_ROOT}/packaging/systemd/aegis-core.service" "${HOME}/.config/systemd/user/aegis-core.service"
    cp "${REPO_ROOT}/packaging/systemd/aegis-overlay.service" "${HOME}/.config/systemd/user/aegis-overlay.service"

    if command -v ryoku >/dev/null 2>&1; then
      echo "[AEGIS Ryoku Installer] Validating Ryoku bar plugin via supported CLI lifecycle..."
      ryoku plugin validate "${REPO_ROOT}/integrations/ryoku/ryoku-plugins/aegis"
      echo "To complete Ryoku bar plugin registration after reviewing permissions, run:"
      echo "  ryoku plugin add ${REPO_ROOT}/integrations/ryoku/ryoku-plugins/aegis --bar --yes"
    fi

    if command -v systemctl >/dev/null 2>&1; then
      systemctl --user daemon-reload || true
    fi
    echo "[AEGIS Ryoku Installer] User-level installation complete on port ${AEGIS_PORT} (port 8765 untouched)."
    ;;
  rollback)
    echo "[AEGIS Ryoku Rollback] Stopping user services and restoring previous snapshot..."
    systemctl --user stop aegis-overlay.service aegis-core.service 2>/dev/null || true
    "${REPO_ROOT}/bin/aegis" restore latest
    ;;
  uninstall)
    echo "[AEGIS Ryoku Uninstall] Removing user-level launchers and systemd units (PRESERVING all user data in ~/.local/share/aegis)..."
    systemctl --user disable --now aegis-overlay.service aegis-core.service 2>/dev/null || true
    rm -f "${HOME}/.local/bin/aegis" "${HOME}/.local/bin/aegis-desktop" "${HOME}/.local/bin/aegis-overlay"
    rm -f "${HOME}/.local/share/applications/aegis.desktop"
    rm -f "${HOME}/.config/systemd/user/aegis-core.service" "${HOME}/.config/systemd/user/aegis-overlay.service"
    echo "[AEGIS Ryoku Uninstall] Clean removal complete. User data and backups were preserved."
    ;;
  *)
    echo "Usage: $0 {install|upgrade|rollback|uninstall}"
    exit 1
    ;;
esac
