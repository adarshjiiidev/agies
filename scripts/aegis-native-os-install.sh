#!/usr/bin/env bash
# ============================================================================
# AEGIS 2.4.1-native-runtime — Safe user-level installer (prepared, opt-in).
# Never touches 127.0.0.1:8765. Never replaces RC1 until explicit activation.
# ============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PKG_DIR="$REPO_ROOT/packaging/native-os"

UNIT_NAME="aegis-native-companion.service"
LAUNCHER_NAME="aegis-native-companion"
DESKTOP_NAME="aegis-native-companion.desktop"

SYSTEMD_USER_DIR="$HOME/.config/systemd/user"
BIN_DIR="$HOME/.local/bin"
APPS_DIR="$HOME/.local/share/applications"
BACKUP_ROOT="${AEGIS_BACKUP_ROOT:-$HOME/.aegis-integration-backups}"

ACTIVATE=0
if [ "${1:-}" = "--activate" ]; then
  ACTIVATE=1
fi

log() { printf '%s\n' "[aegis-native-install] $*"; }
die() { printf '%s\n' "[aegis-native-install] ERROR: $*" >&2; exit 1; }

[ -f "$PKG_DIR/$LAUNCHER_NAME" ] || die "missing $PKG_DIR/$LAUNCHER_NAME"
[ -f "$PKG_DIR/$UNIT_NAME" ] || die "missing $PKG_DIR/$UNIT_NAME"
[ -f "$PKG_DIR/$DESKTOP_NAME" ] || die "missing $PKG_DIR/$DESKTOP_NAME"

# Refuse if 8765 is somehow targeted
if [ "${AEGIS_PORT:-8770}" = "8765" ]; then
  die "refusing to target protected port 8765"
fi

TS="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="$BACKUP_ROOT/native-os-install-$TS"
mkdir -p "$BACKUP_DIR/bin" "$BACKUP_DIR/systemd-user" "$BACKUP_DIR/applications"

for pair in \
  "$BIN_DIR/$LAUNCHER_NAME:$BACKUP_DIR/bin/$LAUNCHER_NAME" \
  "$SYSTEMD_USER_DIR/$UNIT_NAME:$BACKUP_DIR/systemd-user/$UNIT_NAME" \
  "$APPS_DIR/$DESKTOP_NAME:$BACKUP_DIR/applications/$DESKTOP_NAME"
do
  src="${pair%%:*}"
  dst="${pair##*:}"
  if [ -e "$src" ]; then cp -a "$src" "$dst"; log "backed up $src"; fi
done

mkdir -p "$BIN_DIR" "$SYSTEMD_USER_DIR" "$APPS_DIR"
install -m 0755 "$PKG_DIR/$LAUNCHER_NAME" "$BIN_DIR/$LAUNCHER_NAME"
install -m 0644 "$PKG_DIR/$UNIT_NAME" "$SYSTEMD_USER_DIR/$UNIT_NAME"
install -m 0644 "$PKG_DIR/$DESKTOP_NAME" "$APPS_DIR/$DESKTOP_NAME"
systemctl --user daemon-reload

if [ "$ACTIVATE" -eq 1 ]; then
  systemctl --user enable --now "$UNIT_NAME"
  log "installed and activated $UNIT_NAME (single autostart mechanism)"
else
  log "installed $LAUNCHER_NAME, $UNIT_NAME, $DESKTOP_NAME (NOT activated; pass --activate to enable)"
fi
log "backup dir: $BACKUP_DIR"
