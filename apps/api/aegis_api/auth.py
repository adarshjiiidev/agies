"""One authentication + permissions model. Local-first.

- Admin token generated on first run, stored 0600, never sent to browser bundles.
- Cookie session (HttpOnly, SameSite=Strict) + CSRF token for browser; Bearer for CLI/SDK.
- Principal identity bound to every action + audit.
"""
from __future__ import annotations

import hashlib
import secrets as _secrets
import uuid
from datetime import UTC, datetime, timedelta

from .db import Database

SESSION_TTL = timedelta(hours=12)


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class Auth:
    def __init__(self, db: Database):
        self.db = db

    def ensure_admin(self, token_path) -> str:
        """Create admin principal + a local admin token file (0600) if absent. Returns token (server-side only)."""
        admin = self.db.query_one("SELECT id FROM principals WHERE id='admin'")
        if not admin:
            self.db.execute("INSERT INTO principals(id,kind,display_name) VALUES('admin','user','Admin')")
        if token_path.exists():
            return token_path.read_text().strip()
        token = _secrets.token_urlsafe(32)
        token_path.parent.mkdir(parents=True, exist_ok=True)
        import os
        fd = os.open(token_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        try:
            os.write(fd, token.encode())
        finally:
            os.close(fd)
        os.chmod(token_path, 0o600)
        self.db.execute("INSERT INTO api_tokens(id,principal_id,token_hash,label) VALUES(?,?,?,'local-admin')",
                        (uuid.uuid4().hex, "admin", _hash(token)))
        return token

    def verify_bearer(self, token: str) -> str | None:
        row = self.db.query_one("SELECT principal_id FROM api_tokens WHERE token_hash=? AND revoked=0", (_hash(token),))
        return row["principal_id"] if row else None

    def create_session(self, principal_id: str) -> dict:
        sid = uuid.uuid4().hex
        csrf = _secrets.token_urlsafe(24)
        expires = (datetime.now(UTC) + SESSION_TTL).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
        self.db.execute("INSERT INTO sessions(id,principal_id,csrf_token,expires_at) VALUES(?,?,?,?)", (sid, principal_id, csrf, expires))
        return {"session_id": sid, "csrf_token": csrf, "expires_at": expires}

    def get_session(self, session_id: str) -> dict | None:
        row = self.db.query_one("SELECT * FROM sessions WHERE id=? AND revoked=0", (session_id,))
        if not row:
            return None
        if datetime.now(UTC) > datetime.strptime(row["expires_at"], "%Y-%m-%dT%H:%M:%S.%fZ").replace(tzinfo=UTC):
            return None
        return row

    def revoke_session(self, session_id: str) -> None:
        self.db.execute("UPDATE sessions SET revoked=1 WHERE id=?", (session_id,))
