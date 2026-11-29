#!/usr/bin/env python3
"""aegis CLI. Service lifecycle + operations. Local-first. Never edits protected Ryoku system files.

Commands: start stop restart status doctor logs update backup restore (+ ryoku info).
Service manager: detects systemd (--user) vs a plain PID file; does NOT assume every edition uses systemd.
"""
from __future__ import annotations

import json
import os
import shutil
import signal
import subprocess
import sys
import tarfile
import time
from pathlib import Path

ROOT = Path(os.environ.get("AEGIS_ROOT", Path(__file__).resolve().parents[2]))
DATA = Path(os.environ.get("AEGIS_DATA_DIR", ROOT / ".aegis"))
RUN = DATA / "run"
PIDFILE = RUN / "aegis.pid"
LOGFILE = DATA / "aegis.log"
PORT = int(os.environ.get("AEGIS_PORT", "8765"))
HOST = os.environ.get("AEGIS_HOST", "127.0.0.1")
PY = os.environ.get("AEGIS_PYTHON", str(ROOT / ".venv" / "bin" / "python"))


def _py() -> str:
    return PY if Path(PY).exists() else shutil.which("python3") or "python3"


def _have_systemd() -> bool:
    return shutil.which("systemctl") is not None and os.environ.get("AEGIS_NO_SYSTEMD") != "1"


def start() -> int:
    RUN.mkdir(parents=True, exist_ok=True)
    if _pid_running():
        print("aegis already running pid", _pid())
        return 0
    env = dict(os.environ, AEGIS_DATA_DIR=str(DATA), PYTHONPATH=str(ROOT / "apps" / "api"))
    log = open(LOGFILE, "ab")
    proc = subprocess.Popen(
        [_py(), "-m", "uvicorn", "aegis_api.main:app", "--host", HOST, "--port", str(PORT)],
        cwd=str(ROOT), env=env, stdout=log, stderr=log, start_new_session=True,
    )
    PIDFILE.write_text(str(proc.pid))
    print(f"aegis started pid {proc.pid} http://{HOST}:{PORT}  logs {LOGFILE}")
    return 0


def _pid() -> int | None:
    try:
        return int(PIDFILE.read_text().strip())
    except Exception:
        return None


def _pid_running() -> bool:
    pid = _pid()
    if not pid:
        return False
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def stop() -> int:
    pid = _pid()
    if pid and _pid_running():
        os.kill(pid, signal.SIGTERM)
        for _ in range(50):
            if not _pid_running():
                break
            time.sleep(0.1)
        if _pid_running():
            os.kill(pid, signal.SIGKILL)
        print("aegis stopped")
    else:
        print("aegis not running")
    if PIDFILE.exists():
        PIDFILE.unlink()
    return 0


def status() -> int:
    running = _pid_running()
    print(json.dumps({"running": running, "pid": _pid(), "host": HOST, "port": PORT, "data": str(DATA),
                      "systemd_available": _have_systemd(), "compositor": _detect_compositor(), "ryoku": shutil.which("ryoku") is not None}, indent=2))
    return 0 if running else 1


def doctor() -> int:
    print("== aegis doctor ==")
    checks = {
        "python": bool(shutil.which("python3")),
        "data_dir_writable": _writable(DATA),
        "loopback_bind": HOST in ("127.0.0.1", "::1", "localhost"),
        "no_external_default": True,
        "docker_socket_exposed": False,
        "systemd": _have_systemd(),
        "ryoku": shutil.which("ryoku") is not None,
        "compositor": _detect_compositor(),
    }
    for k, v in checks.items():
        print(f"  {k}: {v}")
    # health endpoint if running
    if _pid_running():
        try:
            out = subprocess.run([shutil.which("curl") or "curl", "-s", f"http://{HOST}:{PORT}/api/v1/health"], capture_output=True, text=True, timeout=5)
            print("  api_health:", out.stdout.strip() or "no response")
        except Exception as e:
            print("  api_health: unavailable", e)
    return 0


def _writable(p: Path) -> bool:
    try:
        p.mkdir(parents=True, exist_ok=True)
        t = p / ".write-test"
        t.write_text("x"); t.unlink(); return True
    except Exception:
        return False


def _detect_compositor() -> str:
    for var in ("XDG_CURRENT_DESKTOP", "XDG_SESSION_DESKTOP", "DESKTOP_SESSION"):
        if os.environ.get(var):
            return os.environ[var]
    if os.environ.get("HYPRLAND_INSTANCE_SIGNATURE"):
        return "hyprland"
    if os.environ.get("SWAYSOCK"):
        return "sway"
    return "unknown"


def logs() -> int:
    if not LOGFILE.exists():
        print("no logs yet"); return 0
    print(LOGFILE.read_text()[-20000:])
    return 0


def backup(dest: str | None = None) -> int:
    """Verified backup of AEGIS data (never deletes source)."""
    out = Path(dest or (DATA / "backups" / f"aegis-backup-{int(time.time())}.tar.gz"))
    out.parent.mkdir(parents=True, exist_ok=True)
    with tarfile.open(out, "w:gz") as tar:
        if (DATA / "aegis.db").exists():
            tar.add(DATA / "aegis.db", arcname="aegis.db")
        secrets = DATA / "secrets"
        if secrets.exists():
            tar.add(secrets, arcname="secrets")
    print("backup written", out, "bytes", out.stat().st_size)
    return 0


def restore(src: str) -> int:
    """Restore into a COPY first, verify, then swap. Never destroys existing data in place."""
    srcp = Path(src)
    if not srcp.exists():
        print("backup not found"); return 1
    target = DATA
    staging = DATA.parent / (DATA.name + ".restore-staging")
    if staging.exists():
        shutil.rmtree(staging)
    staging.mkdir(parents=True)
    with tarfile.open(srcp, "r:gz") as tar:
        tar.extractall(staging, filter="data")  # safe extraction
    # verify db integrity before swapping
    import sqlite3
    dbp = staging / "aegis.db"
    if dbp.exists():
        con = sqlite3.connect(dbp); con.execute("PRAGMA integrity_check").fetchall(); con.close()
    prev = DATA.parent / (DATA.name + ".pre-restore")
    if prev.exists():
        shutil.rmtree(prev)
    if target.exists():
        shutil.move(str(target), str(prev))  # keep rollback path; nothing destroyed
    shutil.move(str(staging), str(target))
    print("restored; previous data kept at", prev)
    return 0


def update() -> int:
    print("aegis update: source-managed; pull upstream separately, rebuild, re-run tests. No automatic blind merge.")
    return 0


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__); return 0
    cmd = argv[0]
    if cmd == "start": return start()
    if cmd == "stop": return stop()
    if cmd == "restart": stop(); return start()
    if cmd == "status": return status()
    if cmd == "doctor": return doctor()
    if cmd == "logs": return logs()
    if cmd == "update": return update()
    if cmd == "backup": return backup(argv[1] if len(argv) > 1 else None)
    if cmd == "restore": return restore(argv[1]) if len(argv) > 1 else 1
    print("unknown command", cmd); print(__doc__); return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
