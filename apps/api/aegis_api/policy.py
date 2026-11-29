"""Deny-by-default authorization + approval lifecycle enforced in the backend.

A UI approval is NOT sufficient; execution re-validates scope, expiry, principal
and single-use at execution time. No capability runs unless registered + enabled.
"""
from __future__ import annotations

import hashlib
import json
import uuid
from datetime import UTC, datetime, timedelta

from .audit import AuditLog
from .db import Database, dumps


def _now() -> datetime:
    return datetime.now(UTC)


def _iso(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def args_hash(capability_id: str, args: dict) -> str:
    return hashlib.sha256(dumps({"capability": capability_id, "args": args}).encode()).hexdigest()


class PolicyError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


class Policy:
    def __init__(self, db: Database, audit: AuditLog):
        self.db = db
        self.audit = audit

    # ---- capability registry (deny-by-default) ----
    def register_capability(self, cap_id: str, name: str, kind: str, description: str = "",
                            requires_approval: bool = True, registered_by: str = "aegis-core") -> None:
        self.db.execute(
            "INSERT INTO capabilities(id,name,kind,description,requires_approval,registered_by) VALUES(?,?,?,?,?,?) "
            "ON CONFLICT(id) DO UPDATE SET name=excluded.name,kind=excluded.kind,description=excluded.description,"
            "requires_approval=excluded.requires_approval,enabled=1",
            (cap_id, name, kind, description, 1 if requires_approval else 0, registered_by),
        )

    def get_capability(self, cap_id: str) -> dict | None:
        return self.db.query_one("SELECT * FROM capabilities WHERE id=? AND enabled=1", (cap_id,))

    def list_capabilities(self) -> list[dict]:
        return self.db.query("SELECT * FROM capabilities ORDER BY id")

    # ---- approvals ----
    def request_approval(self, principal: str, capability_id: str, args: dict, scope: dict | None = None,
                         ttl_seconds: int = 600, single_use: bool = True) -> dict:
        if not self.get_capability(capability_id):
            raise PolicyError("unknown_capability", f"capability '{capability_id}' is not registered")
        approval_id = uuid.uuid4().hex
        expires = _iso(_now() + timedelta(seconds=ttl_seconds))
        self.db.execute(
            "INSERT INTO approvals(id,principal_id,capability_id,scope,args_hash,status,single_use,expires_at) VALUES(?,?,?,?,?,?,?,?)",
            (approval_id, principal, capability_id, dumps(scope or {}), args_hash(capability_id, args), "pending", 1 if single_use else 0, expires),
        )
        self.audit.record(principal, "approval.request", capability_id, {"approval_id": approval_id, "scope": scope or {}})
        return {"approval_id": approval_id, "status": "pending", "expires_at": expires}

    def decide_approval(self, approval_id: str, decided_by: str, granted: bool) -> dict:
        row = self.db.query_one("SELECT * FROM approvals WHERE id=?", (approval_id,))
        if not row:
            raise PolicyError("not_found", "approval not found")
        if row["status"] != "pending":
            raise PolicyError("already_decided", f"approval already {row['status']}")
        if _now() > _parse(row["expires_at"]):
            self.db.execute("UPDATE approvals SET status='expired' WHERE id=?", (approval_id,))
            raise PolicyError("expired", "approval expired")
        status = "granted" if granted else "denied"
        self.db.execute("UPDATE approvals SET status=?,decided_by=?,decided_at=? WHERE id=?",
                        (status, decided_by, _iso(_now()), approval_id))
        self.audit.record(decided_by, "approval.decide", row["capability_id"], {"approval_id": approval_id, "granted": granted})
        return {"approval_id": approval_id, "status": status}

    def authorize_execution(self, approval_id: str | None, principal: str, capability_id: str, args: dict) -> None:
        """Re-validate at execution time. Deny-by-default."""
        cap = self.get_capability(capability_id)
        if not cap:
            raise PolicyError("unknown_capability", f"capability '{capability_id}' is not registered or disabled")
        if not cap["requires_approval"]:
            return
        if not approval_id:
            raise PolicyError("approval_required", "this capability requires a backend-validated approval")
        row = self.db.query_one("SELECT * FROM approvals WHERE id=?", (approval_id,))
        if not row:
            raise PolicyError("approval_not_found", "approval not found")
        if row["principal_id"] != principal:
            raise PolicyError("principal_mismatch", "approval bound to a different principal")
        if row["capability_id"] != capability_id:
            raise PolicyError("capability_mismatch", "approval is for a different capability")
        if row["status"] != "granted":
            raise PolicyError("approval_not_granted", f"approval status is {row['status']}")
        if _now() > _parse(row["expires_at"]):
            self.db.execute("UPDATE approvals SET status='expired' WHERE id=?", (approval_id,))
            raise PolicyError("expired", "approval expired")
        if row["args_hash"] != args_hash(capability_id, args):
            raise PolicyError("scope_mismatch", "arguments differ from approved scope")
        # scope allowlist re-check for filesystem-style capabilities
        scope = json.loads(row["scope"] or "{}")
        self._check_scope(scope, args)
        if row["single_use"]:
            self.db.execute("UPDATE approvals SET status='used' WHERE id=? AND status='granted'", (approval_id,))
        self.audit.record(principal, "execution.authorize", capability_id, {"approval_id": approval_id})

    def _check_scope(self, scope: dict, args: dict) -> None:
        allow_paths = scope.get("paths")
        if allow_paths is not None:
            target = str(args.get("path", ""))
            if not any(target == p or target.startswith(p.rstrip("/") + "/") for p in allow_paths):
                raise PolicyError("scope_mismatch", "path outside approved scope")
        allow_targets = scope.get("targets")
        if allow_targets is not None:
            target = str(args.get("target", ""))
            if target not in allow_targets:
                raise PolicyError("scope_mismatch", "target outside approved allowlist")


def _parse(ts: str) -> datetime:
    return datetime.strptime(ts, "%Y-%m-%dT%H:%M:%S.%fZ").replace(tzinfo=UTC)
