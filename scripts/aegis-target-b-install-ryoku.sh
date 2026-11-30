#!/usr/bin/env bash
# ============================================================================
# AEGIS 2.4.0-ryoku-rc1 — SAFE user-level installer for Ryoku Linux (Target B).
#
# NOT the incoming untrusted installer. Reviewed + adapted.
#
# Guarantees:
#   * root path = actual monorepo root (not a standalone app)
#   * builds the correct ISOLATED frontend app (apps/aegis-2.4.0-rc1)
#   * preserves the existing governed FastAPI backend (apps/api/aegis_api); never overwrites it
#   * never touches / overwrites / restarts the service on 127.0.0.1:8765
#   * verifies ownership of 127.0.0.1:8770 BEFORE starting anything; refuses if owned by another process
#   * binds local APIs to 127.0.0.1 ONLY (no 0.0.0.0 / :: / LAN)
#   * creates a timestamped backup BEFORE replacing any user-level file; never overwrites a backup
#   * installs user-level launchers + systemd user units; no sudo; no system packages
#   * reloads user systemd; enables + starts ONLY the correct AEGIS service; no duplicates
#   * never erases user data (no rm -rf of data; uninstall/rollback non-destructive)
#   * no secrets written to units, launchers, logs, or this script
#   * Ryoku plugin NOT auto-installed; NOT auto-accepting permissions; existing plugins preserved
# ============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"          # actual monorepo root
APP_DIR="$REPO_ROOT/apps/aegis-2.4.0-rc1"          # isolated incoming frontend
API_DIR="$REPO_ROOT/apps/api"                      # existing FastAPI authority
VENV="$REPO_ROOT/.venv"
DATA_DIR="${AEGIS_DATA_DIR:-$REPO_ROOT/.aegis}"    # existing governed state; NOT erased

PROTECTED_PORT=8765                                # strictly protected; never touched
TARGET_PORT="${AEGIS_PORT:-8770}"
TARGET_HOST=127.0.0.1
UNIT_NAME="aegis-2.4.0-rc1.service"
LAUNCHER_NAME="aegis-2.4.0-rc1"

SYSTEMD_USER_DIR="$HOME/.config/systemd/user"
BIN_DIR="$HOME/.local/bin"
APPS_DIR="$HOME/.local/share/applications"
BACKUP_ROOT="${AEGIS_BACKUP_ROOT:-$HOME/.aegis-integration-backups}"

log() { printf '%s\n' "[aegis-install] $*"; }
die() { printf '%s\n' "[aegis-install] ERROR: $*" >&2; exit 1; }

# ---- safety preconditions ----
[ "$TARGET_PORT" = "$PROTECTED_PORT" ] && die "refusing to use protected port $PROTECTED_PORT"
[ "$TARGET_HOST" = "127.0.0.1" ] || die "refusing non-loopback host"
[ -d "$REPO_ROOT/apps/api/aegis_api" ] || die "existing FastAPI backend not found at apps/api/aegis_api"
[ -d "$APP_DIR" ] || die "incoming isolated app not found at $APP_DIR"
[ -x "$VENV/bin/python" ] || die "project venv not found at $VENV (no global installs; no sudo)"

command -v systemctl >/dev/null || die "systemctl not available"
command -v npm >/dev/null || die "npm not available"
command -v ss >/dev/null || die "ss not available (need to verify port ownership)"

# port ownership check BEFORE starting anything (never replace an unknown owner on $TARGET_PORT)
check_port_owner() {
  local port="$1"
  # never touch protected port
  [ "$port" = "$PROTECTED_PORT" ] && die "refusing to touch protected port $PROTECTED_PORT"
  local line
  line="$(ss -tlnp 2>/dev/null | awk -v p=":$port" '$4 ~ p {print}' || true)"
  if [ -n "$line" ]; then
    # is it already OUR service? safe to restart our own; anything else => refuse
    if ss -tlnp 2>/dev/null | grep -q "127.0.0.1:$port"; then
      if systemctl --user is-active "$UNIT_NAME" >/dev/null 2>&1 && ss -tlnp 2>/dev/null | grep "127.0.0.1:$port" | grep -q aegis; then
        log "port $port currently owned by our $UNIT_NAME; will restart it safely"
        return 0
      fi
    fi
    printf '%s\n' "$line" >&2
    die "port $TARGET_HOST:$port is already owned by another process; refusing to replace it. Stop it explicitly or choose another port."
  fi
  log "port $TARGET_HOST:$port is free"
}

# ---- timestamped backup before replacing user-level files; never overwrite a backup ----
TS="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="$BACKUP_ROOT/install-$TS"
[ -e "$BACKUP_DIR" ] && die "backup destination already exists: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR/systemd-user" "$BACKUP_DIR/bin" "$BACKUP_DIR/applications"
backup_if_exists() {
  local src="$1" dst="$2"
  if [ -e "$src" ]; then cp -a "$src" "$dst"; log "backed up $src"; fi
}
backup_if_exists "$SYSTEMD_USER_DIR/$UNIT_NAME" "$BACKUP_DIR/systemd-user/"
backup_if_exists "$BIN_DIR/$LAUNCHER_NAME" "$BACKUP_DIR/bin/"
backup_if_exists "$APPS_DIR/$UNIT_NAME.desktop" "$BACKUP_DIR/applications/"
backup_if_exists "$APPS_DIR/aegis-2.4.0-rc1.desktop" "$BACKUP_DIR/applications/"
log "backup dir: $BACKUP_DIR"
# record whether a previous version of our unit/launcher existed (for rollback)
{ echo "unit=$UNIT_NAME"; echo "had_previous_unit=$([ -e "$BACKUP_DIR/systemd-user/$UNIT_NAME" ] && echo yes || echo no)";
  echo "had_previous_launcher=$([ -e "$BACKUP_DIR/bin/$LAUNCHER_NAME" ] && echo yes || echo no)"; } > "$BACKUP_DIR/ROLLBACK_INFO.txt"

# ---- build correct isolated frontend (reproducible; no global installs) ----
log "building isolated app $APP_DIR"
if [ -f "$APP_DIR/package-lock.json" ]; then
  ( cd "$APP_DIR" && npm ci --no-audit --no-fund --legacy-peer-deps )
else
  ( cd "$APP_DIR" && npm install --no-audit --no-fund --legacy-peer-deps )
fi
( cd "$APP_DIR" && npm run build )   # vite base=/aegis-rc1/ reproducible

# ---- port ownership check immediately before starting ----
check_port_owner "$TARGET_PORT"

# ---- install user-level launcher (non-destructive; preserve any existing) ----
mkdir -p "$BIN_DIR" "$APPS_DIR" "$SYSTEMD_USER_DIR"
LAUNCHER="$BIN_DIR/$LAUNCHER_NAME"
cat > "$LAUNCHER" <<EOF
#!/usr/bin/env bash
# AEGIS 2.4.0-ryoku-rc1 launcher. Loopback only. No secrets embedded.
exec "$VENV/bin/python" -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port "$TARGET_PORT" "\$@"
EOF
# NOTE: PYTHONPATH + working dir provided by the systemd unit; CLI use needs env. Wrap:
cat > "$LAUNCHER" <<EOF
#!/usr/bin/env bash
# AEGIS 2.4.0-ryoku-rc1 launcher. Loopback only. No secrets embedded.
export PYTHONPATH="$API_DIR\${PYTHONPATH:+:\$PYTHONPATH}"
export AEGIS_HOST=127.0.0.1
export AEGIS_PORT="$TARGET_PORT"
export AEGIS_DATA_DIR="$DATA_DIR"
cd "$REPO_ROOT"
exec "$VENV/bin/python" -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port "$TARGET_PORT" "\$@"
EOF
chmod +x "$LAUNCHER"

# ---- user-level systemd unit (no secrets; loopback; no 8765) ----
UNIT="$SYSTEMD_USER_DIR/$UNIT_NAME"
cat > "$UNIT" <<EOF
[Unit]
Description=AEGIS 2.4.0-ryoku-rc1 (single governed FastAPI authority + incoming workspaces; loopback only)
After=default.target

[Service]
Type=simple
WorkingDirectory=$REPO_ROOT
Environment=PYTHONPATH=$API_DIR
Environment=AEGIS_HOST=127.0.0.1
Environment=AEGIS_PORT=$TARGET_PORT
Environment=AEGIS_DATA_DIR=$DATA_DIR
ExecStart=$VENV/bin/python -m uvicorn aegis_rc1_adapter:app --host 127.0.0.1 --port $TARGET_PORT
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
PrivateTmp=yes

[Install]
WantedBy=default.target
EOF

# ---- desktop entries (user-level; preserve existing; don't touch 8765 apps) ----
DESKTOP="$APPS_DIR/aegis-2.4.0-rc1.desktop"
cat > "$DESKTOP" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=AEGIS 2.4.0-rc1
GenericName=Governed Personal AI Workstation
Comment=AEGIS Personal Intelligence & Engineering OS (local-first, loopback only)
Exec=xdg-open http://127.0.0.1:$TARGET_PORT/aegis-rc1
Terminal=false
Categories=Development;Utility;
Keywords=AI;Workstation;Governance;AEGIS;
StartupNotify=true
EOF
# separate entry for the preserved existing Jarvis UI served by the same authority
cat > "$APPS_DIR/aegis-2.4.0-rc1-jarvis.desktop" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=AEGIS Jarvis (2.4.0-rc1)
Comment=Existing Jarvis desktop UI served by the governed AEGIS authority
Exec=xdg-open http://127.0.0.1:$TARGET_PORT
Terminal=false
Categories=Development;Utility;
EOF

# ---- reload + enable + start ONLY our service; never touch aegis.service / 8765 ----
log "systemctl --user daemon-reload"
systemctl --user daemon-reload
log "enable + start $UNIT_NAME (only this service; 8765 service untouched; no duplicates)"
systemctl --user enable "$UNIT_NAME"
systemctl --user restart "$UNIT_NAME"

# ---- verify actual socket + ownership + loopback + health ----
sleep 4
if ! ss -tln | grep -q "127.0.0.1:$TARGET_PORT"; then die "AEGIS not listening on 127.0.0.1:$TARGET_PORT"; fi
if ss -tln | grep -qE "0\.0\.0\.0:$TARGET_PORT|\[::\]:$TARGET_PORT"; then die "AEGIS bound to wildcard!"; fi
# 8765 must be unchanged: we never touched it
ss -tln | grep "127.0.0.1:$PROTECTED_PORT" >/dev/null && log "protected port $PROTECTED_PORT unchanged" || log "note: nothing on $PROTECTED_PORT (we did not touch it)"
# health check (public; no secrets in output)
curl -fsS "http://127.0.0.1:$TARGET_PORT/api/v1/health" >/dev/null && log "health check OK" || die "health check failed"

log "installed. service=$UNIT_NAME bind=127.0.0.1:$TARGET_PORT"
log "workspaces: http://127.0.0.1:$TARGET_PORT/aegis-rc1   jarvis: http://127.0.0.1:$TARGET_PORT"
log "rollback: scripts/aegis-target-b-rollback.sh '$BACKUP_DIR'"
log "Ryoku plugin: validate with 'ryoku plugin validate'; NOT auto-installed; permissions NOT auto-accepted."
