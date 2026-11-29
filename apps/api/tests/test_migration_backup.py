"""Migration + backup/restore + restart recovery tests."""
from __future__ import annotations

import sqlite3
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
CLI = ROOT / "apps" / "cli" / "aegis_cli.py"


def test_migration_is_idempotent_and_nondestructive(tmp_path, monkeypatch):
    monkeypatch.setenv("AEGIS_DATA_DIR", str(tmp_path / ".aegis"))
    sys.path.insert(0, str(ROOT / "apps" / "api"))
    from aegis_api.main import create_app
    app = create_app()
    dbp = tmp_path / ".aegis" / "aegis.db"
    con = sqlite3.connect(dbp)
    con.execute("INSERT INTO tasks(id,principal_id,title,state) VALUES('t','admin','keep','pending')"); con.commit(); con.close()
    # re-run create_app (migrate again); data preserved
    create_app()
    con = sqlite3.connect(dbp); rows = con.execute("SELECT id FROM tasks WHERE id='t'").fetchall(); con.close()
    assert rows == [("t",)]


def test_restart_recovery_marks_interrupted(tmp_path, monkeypatch):
    monkeypatch.setenv("AEGIS_DATA_DIR", str(tmp_path / ".aegis"))
    sys.path.insert(0, str(ROOT / "apps" / "api"))
    from aegis_api.main import create_app
    app = create_app()
    db = app.state.db
    db.execute("INSERT INTO tasks(id,principal_id,title,state,lease_expires_at) VALUES('r','admin','x','running','2000-01-01T00:00:00.000Z')")
    # new app instance triggers recover_on_startup
    app2 = create_app()
    row = app2.state.db.query_one("SELECT state FROM tasks WHERE id='r'")
    assert row["state"] == "interrupted"


def test_cli_backup_restore_roundtrip(tmp_path):
    data = tmp_path / ".aegis"; data.mkdir()
    # make a db
    sys.path.insert(0, str(ROOT / "apps" / "api"))
    from aegis_api.db import Database
    d = Database(data / "aegis.db"); d.migrate(); d.execute("INSERT INTO tasks(id,principal_id,title,state) VALUES('k','a','v','pending')"); d.close()
    env = {"AEGIS_DATA_DIR": str(data), "PATH": "/usr/bin:/bin"}
    backup = tmp_path / "bk.tgz"
    subprocess.run([sys.executable, str(CLI), "backup", str(backup)], env=env, check=True, capture_output=True)
    assert backup.exists() and backup.stat().st_size > 0
    # corrupt live then restore
    (data / "aegis.db").write_bytes(b"garbage")
    r = subprocess.run([sys.executable, str(CLI), "restore", str(backup)], env=env, check=True, capture_output=True, text=True)
    assert "restored" in r.stdout
    con = sqlite3.connect(data / "aegis.db"); rows = con.execute("SELECT id FROM tasks WHERE id='k'").fetchall(); con.close()
    assert rows == [("k",)]
    assert (data.parent / (data.name + ".pre-restore")).exists()  # rollback path kept
