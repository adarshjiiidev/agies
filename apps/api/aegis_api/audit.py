"""Tamper-evident, append-only audit log with a SHA-256 hash chain.

No API exposes update/delete. verify() recomputes the chain. Sensitive fields
must be redacted before calling record(); secrets are never passed in.
"""
from __future__ import annotations

import hashlib
import uuid

from .db import Database, dumps

GENESIS = "0" * 64

REDACT_KEYS = {
    "password", "token", "api_key", "apikey", "secret", "authorization",
    "cookie", "session", "private_key", "passphrase", "key",
}


def redact(obj):
    if isinstance(obj, dict):
        return {k: ("***REDACTED***" if k.lower() in REDACT_KEYS else redact(v)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [redact(v) for v in obj]
    return obj


class AuditLog:
    def __init__(self, db: Database):
        self.db = db

    def record(self, actor: str, action: str, target: str = "", payload=None, correlation_id: str = "") -> str:
        event_id = uuid.uuid4().hex
        payload_json = dumps(redact(payload or {}))
        row = self.db.query_one("SELECT hash, seq FROM audit_log ORDER BY seq DESC LIMIT 1")
        prev_hash = row["hash"] if row else GENESIS
        ts = self.db.query_one("SELECT strftime('%Y-%m-%dT%H:%M:%fZ','now') AS t")["t"]
        chain_input = "\x1f".join([prev_hash, event_id, ts, actor, action, target, payload_json, correlation_id])
        digest = hashlib.sha256(chain_input.encode("utf-8")).hexdigest()
        self.db.execute(
            "INSERT INTO audit_log(event_id,ts,actor,action,target,payload,correlation_id,prev_hash,hash) VALUES(?,?,?,?,?,?,?,?,?)",
            (event_id, ts, actor, action, target, payload_json, correlation_id, prev_hash, digest),
        )
        return event_id

    def verify(self) -> dict:
        rows = self.db.query("SELECT * FROM audit_log ORDER BY seq ASC")
        prev = GENESIS
        for i, r in enumerate(rows):
            chain_input = "\x1f".join([prev, r["event_id"], r["ts"], r["actor"], r["action"], r["target"], r["payload"], r["correlation_id"]])
            expect = hashlib.sha256(chain_input.encode("utf-8")).hexdigest()
            if r["prev_hash"] != prev or r["hash"] != expect:
                return {"ok": False, "entries": len(rows), "broken_at_seq": r["seq"], "index": i}
            prev = r["hash"]
        return {"ok": True, "entries": len(rows), "head": prev}

    def tail(self, limit: int = 100) -> list[dict]:
        return self.db.query("SELECT * FROM audit_log ORDER BY seq DESC LIMIT ?", (limit,))
