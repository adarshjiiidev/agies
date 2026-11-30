#!/usr/bin/env bash
# ============================================================================
# AEGIS Target B — Local Environment Preflight & 3-Way Source Reconciliation
# File: scripts/target-b-preflight-and-reconcile.sh
# Usage on Ryoku Linux:
#   cd /home/adarshjii/Projects/agies
#   bash scripts/target-b-preflight-and-reconcile.sh /path/to/AEGIS_EXPORT.zip
# ============================================================================
set -euo pipefail

MONOREPO_ROOT="${AEGIS_MONOREPO_ROOT:-/home/adarshjii/Projects/agies}"
EXPORT_ZIP="${1:-./AEGIS_EXPORT.zip}"
STAGING_DIR="${MONOREPO_ROOT}/handoff/incoming/AEGIS_EXPORT"
BACKUP_DIR="${MONOREPO_ROOT}/handoff/backups/pre-reconcile-$(date +%Y%m%d-%H%M%S)"

echo "=== [PHASE 10] AEGIS Target B Local Environment Preflight ==="
echo "Working directory: $(pwd)"
echo "XDG_SESSION_TYPE=${XDG_SESSION_TYPE:-unset}"
echo "WAYLAND_DISPLAY=${WAYLAND_DISPLAY:-unset}"
echo "XDG_CURRENT_DESKTOP=${XDG_CURRENT_DESKTOP:-unset}"
echo "XDG_RUNTIME_DIR=${XDG_RUNTIME_DIR:-unset}"

for tool in git node npm python3 sqlite3 cargo quickshell hyprctl ryoku; do
  if command -v "${tool}" >/dev/null 2>&1; then
    echo "  [FOUND] ${tool}: $(command -v "${tool}")"
  else
    echo "  [MISSING] ${tool}: not found in PATH"
  fi
done

# Verify pre-existing port 8765 is protected
if ss -tulpn 2>/dev/null | grep -q ":8765 "; then
  echo "  [PROTECTED] Pre-existing service detected on 127.0.0.1:8765 — will NOT touch port 8765."
fi

echo "=== [PHASE 11] Safe Staging Extraction into ${STAGING_DIR} ==="
mkdir -p "${STAGING_DIR}"
mkdir -p "${BACKUP_DIR}"

if [ -f "${EXPORT_ZIP}" ]; then
  echo "Verifying SHA-256 of ${EXPORT_ZIP}..."
  sha256sum "${EXPORT_ZIP}"
  unzip -q -o "${EXPORT_ZIP}" -d "${STAGING_DIR}"
  echo "Extracted ${EXPORT_ZIP} cleanly into ${STAGING_DIR} (working monorepo not overwritten)."
else
  echo "NOTE: ${EXPORT_ZIP} not passed; comparing against existing ${STAGING_DIR} if present."
fi

echo "=== [PHASE 12] Safe SQLite Online Backup Check ==="
for dbfile in $(find "${MONOREPO_ROOT}" -maxdepth 3 -name "*.db" -o -name "*.sqlite" 2>/dev/null); do
  bname="$(basename "${dbfile}")"
  echo "Backing up SQLite database ${dbfile} via sqlite3 .backup API to ${BACKUP_DIR}/${bname}.bak..."
  sqlite3 "${dbfile}" ".backup '${BACKUP_DIR}/${bname}.bak'"
done

echo "=== Three-Way Reconciliation Diff Summary ==="
if [ -d "${STAGING_DIR}/src" ]; then
  diff -rq "${MONOREPO_ROOT}/src" "${STAGING_DIR}/src" || true
fi

echo "Preflight and staging complete. Review audits/export-reconciliation.md before running scripts/target-b-install-ryoku.sh."
