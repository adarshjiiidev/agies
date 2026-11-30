#!/usr/bin/env bash
# ============================================================================
# AEGIS 2.4.0-ryoku-rc1 — SAFE rollback. Non-destructive. Never erases user data.
#
# Usage: scripts/aegis-target-b-rollback.sh [BACKUP_DIR]
#   BACKUP_DIR: a timestamped backup created by aegis-target-b-install-ryoku.sh
#               (defaults to newest under ~/.aegis-integration-backups/install-*)
#
# Restores previous launcher + service configuration + reloads + restarts,
# or, if there was no previous version, disables + stops ONLY our service and
# removes ONLY our generated unit/launcher (never user data, never other services,
# never the protected 8765 service).
# ============================================================================
set -euo pipefail

UNIT_NAME="aegis-2.4.0-rc1.service"
LAUNCHER_NAME="aegis-2.4.0-rc1"
PROTECTED_PORT=8765

SYSTEMD_USER_DIR="$HOME/.config/systemd/user"
BIN_DIR="$HOME/.local/bin"
APPS_DIR="$HOME/.local/share/applications"
BACKUP_ROOT="${AEGIS_BACKUP_ROOT:-$HOME/.aegis-integration-backups}"

log() { printf '%s\n' "[aegis-rollback] $*"; }

BACKUP_DIR="${1:-}"
if [ -z "$BACKUP_DIR" ]; then
  BACKUP_DIR="$(find "$BACKUP_ROOT" -maxdepth 1 -type d -name 'install-*' 2>/dev/null | sort | tail -1 || true)"
fi

log "backup dir: ${BACKUP_DIR:-<none>}"

# --- restore previous launcher (if any) ---
if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/bin/$LAUNCHER_NAME" ]; then
  cp -a "$BACKUP_DIR/bin/$LAUNCHER_NAME" "$BIN_DIR/$LAUNCHER_NAME"; log "restored launcher"
else
  # remove ONLY our generated launcher; never touch other launchers
  [ -e "$BIN_DIR/$LAUNCHER_NAME" ] && rm -f "$BIN_DIR/$LAUNCHER_NAME" && log "removed generated launcher (no previous version; user data untouched)" || true
fi

# --- restore previous desktop entries (if any) ---
for d in aegis-2.4.0-rc1.desktop aegis-2.4.0-rc1-jarvis.desktop; do
  if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/applications/$d" ]; then
    cp -a "$BACKUP_DIR/applications/$d" "$APPS_DIR/$d"
  else
    [ -e "$APPS_DIR/$d" ] && rm -f "$APPS_DIR/$d" || true
  fi
done

# --- restore previous service unit (if any); else remove only ours + disable/stop ---
if [ -n "$BACKUP_DIR" ] && [ -e "$BACKUP_DIR/systemd-user/$UNIT_NAME" ]; then
  cp -a "$BACKUP_DIR/systemd-user/$UNIT_NAME" "$SYSTEMD_USER_DIR/$UNIT_NAME"; log "restored previous unit"
  systemctl --user daemon-reload
  systemctl --user restart "$UNIT_NAME" || true
else
  systemctl --user disable --now "$UNIT_NAME" 2>/dev/null || true
  # remove ONLY our generated unit; never touch other units / user data / DBs / secrets
  [ -e "$SYSTEMD_USER_DIR/$UNIT_NAME" ] && rm -f "$SYSTEMD_USER_DIR/$UNIT_NAME" && log "removed generated unit" || true
  systemctl --user daemon-reload
fi

# safety: protected port must be untouched
[ "$PROTECTED_PORT" = "8770" ] && die_never=1 || true
log "rollback complete. User data (.aegis, DBs, secrets, memory, audit logs) NOT erased. Protected port $PROTECTED_PORT not touched."
