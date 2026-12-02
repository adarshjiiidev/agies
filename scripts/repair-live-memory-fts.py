#!/usr/bin/env python3
"""Safe, idempotent live SQLite FTS5 repair for .aegis/aegis.db.
Uses SQLite online backup API before migrating memories_fts -> (mid, content).
Never deletes memories rows. Never restarts protected services.
"""
import os
import sqlite3
import sys
import time
from pathlib import Path

def main():
    db_path = Path(os.environ.get("AEGIS_DB", "/home/adarshjii/Projects/agies/.aegis/aegis.db"))
    if not db_path.exists():
        print(f"DB not found: {db_path}", file=sys.stderr)
        return 1

    ts = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    bak_dir = Path.home() / ".aegis-integration-backups" / f"memory-fts-repair-{ts}"
    bak_dir.mkdir(parents=True, exist_ok=True)
    bak_path = bak_dir / "aegis.db.bak"

    src = sqlite3.connect(str(db_path), timeout=5.0)
    dst = sqlite3.connect(str(bak_path))
    src.backup(dst)
    dst.close()

    bak_chk = sqlite3.connect(str(bak_path)).execute("PRAGMA integrity_check").fetchone()[0]
    if bak_chk != "ok":
        print(f"Backup integrity check failed: {bak_chk}", file=sys.stderr)
        return 1

    cols = [r[1] for r in src.execute("PRAGMA table_info(memories_fts)").fetchall()]
    before_count = src.execute("SELECT COUNT(*) FROM memories").fetchone()[0]
    print(f"Backup OK ({bak_path.stat().st_size} bytes). memories count={before_count}, memories_fts cols={cols}")

    if "mid" in cols:
        print("memories_fts already has canonical `mid` column; nothing to repair.")
        src.close()
        return 0

    try:
        src.execute("PRAGMA busy_timeout=5000")
        src.execute("BEGIN IMMEDIATE")
        src.execute("DROP TABLE IF EXISTS memories_fts")
        src.execute("CREATE VIRTUAL TABLE memories_fts USING fts5(mid, content)")
        src.execute(
            "INSERT INTO memories_fts(mid, content) SELECT id, content FROM memories WHERE state != 'deleted' AND content IS NOT NULL"
        )
        src.execute(
            "INSERT OR IGNORE INTO schema_migrations(version, name) VALUES(4, '004_repair_memories_fts.sql')"
        )
        src.commit()
    except sqlite3.OperationalError as e:
        src.rollback()
        if "locked" in str(e).lower():
            print("MAINTENANCE_REQUIRED_DATABASE_LOCKED", file=sys.stderr)
            return 2
        raise

    after_cols = [r[1] for r in src.execute("PRAGMA table_info(memories_fts)").fetchall()]
    after_count = src.execute("SELECT COUNT(*) FROM memories").fetchone()[0]
    integrity = src.execute("PRAGMA integrity_check").fetchone()[0]
    fts_count = src.execute("SELECT COUNT(*) FROM memories_fts").fetchone()[0]
    src.close()

    assert after_cols == ["mid", "content"], f"Unexpected cols: {after_cols}"
    assert after_count == before_count, f"Memory count changed: {before_count} -> {after_count}"
    assert integrity == "ok", f"Integrity failed: {integrity}"
    print(f"Repair complete: cols={after_cols}, memories={after_count}, fts_rows={fts_count}, integrity={integrity}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
