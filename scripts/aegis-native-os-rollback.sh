#!/usr/bin/env bash
# ============================================================================
# AEGIS 2.4.1-native-runtime — Safe non-destructive rollback.
# Never erases .aegis/, DBs, secrets, memory, audit logs, or touches 8765.
# ============================================================================
set -euo pipefail

UNIT_NAME="aegis-native-companion.service"
LAUNCHER_NAME="aegis-native-companion"
DESKTOP_NAME="aegis-native-companion.desktop"

SYSTEMD_USER_DIR="$HOME/.config/systemd/user"
BIN_DIR="$HOME/.local/bin"
APPS_DIR="$HOME/.local/share/applications"
BACKUP_ROOT="${AEGIS_BACKUP_ROOT:-$HOME/.aegis-integration-backups}"

log() { printf '%s\n' "[aegis-native-rollback] $*"; }

BACKUP_DIR="${1:-}"
if [ -z "$BACKUP_DIR" ]; then
  BACKUP_DIR="$(find "$BACKUP_ROOT" -maxdepth 1 -type d -name 'native-os-install-*' 2>/dev/null | sort | tail -1 || true)"
fi

systemctl --user disable --now "$UNIT_NAME" 2>/dev/null || true

if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/bin/$LAUNCHER_NAME" ]; then
  cp -a "$BACKUP_DIR/bin/$LAUNCHER_NAME" "$BIN_DIR/$LAUNCHER_NAME"
else
  rm -f "$BIN_DIR/$LAUNCHER_NAME"
fi

if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/applications/$DESKTOP_NAME" ]; then
  cp -a "$BACKUP_DIR/applications/$DESKTOP_NAME" "$APPS_DIR/$DESKTOP_NAME"
else
  rm -f "$APPS_DIR/$DESKTOP_NAME"
fi

if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/systemd-user/$UNIT_NAME" ]; then
  cp -a "$BACKUP_DIR/systemd-user/$UNIT_NAME" "$SYSTEMD_USER_DIR/$UNIT_NAME"
else
  rm -f "$SYSTEMD_USER_DIR/$UNIT_NAME"
fi

systemctl --user daemon-reload
log "rollback complete; RC1 and port 8765 untouched; user data preserved."
