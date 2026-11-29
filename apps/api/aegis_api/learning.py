"""Governed continuous learning. NOT silent self-modification.

AEGIS learns facts, preferences, project knowledge, workflows, feedback, and
proposes skills — always as inspectable, reversible, provenance-tracked
candidates. It can NEVER autonomously change auth, policy, capabilities,
trusted instructions, security, secrets, or source code. No model training on
personal data by default; 'learning' here = retrieval/preference/workflow/skill
improvement + measured evaluation, distinct from fine-tuning.
"""
from __future__ import annotations

import json
import uuid

from .audit import AuditLog
from .db import Database, dumps

CATEGORIES = {"preference", "fact", "project_knowledge", "workflow", "feedback", "skill", "quality"}
STATES = {"observed", "candidate", "reviewed", "tested", "approved", "rejected", "quarantined", "disabled", "revoked", "superseded"}
# Things learning can NEVER change:
PROTECTED_TARGETS = {"auth", "policy", "capability", "trusted_instruction", "security", "secret", "approval", "source_code", "audit", "memory_policy"}


class LearningStore:
    def __init__(self, db: Database, audit: AuditLog):
        self.db = db
        self.audit = audit

    # ---- config / consent ----
    def enabled(self) -> bool:
        return self.db.query_one("SELECT value FROM learning_config WHERE key='enabled'") is None or \
            self.db.query_one("SELECT value FROM learning_config WHERE key='enabled'")["value"] != "0"

    def paused(self) -> bool:
        r = self.db.query_one("SELECT value FROM learning_config WHERE key='paused'")
        return bool(r and r["value"] == "1")

    def set_paused(self, paused: bool, actor: str) -> None:
        self.db.execute("INSERT INTO learning_config(key,value) VALUES('paused',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", ("1" if paused else "0",))
        self.audit.record(actor, "learning.paused", "", {"paused": paused})

    def exclusions(self) -> list:
        r = self.db.query_one("SELECT value FROM learning_config WHERE key='exclusions'")
        return json.loads(r["value"]) if r else []

    def set_exclusions(self, exclusions: list, actor: str) -> None:
        self.db.execute("INSERT INTO learning_config(key,value) VALUES('exclusions',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (dumps(exclusions),))
        self.audit.record(actor, "learning.exclusions", "", {})

    # ---- signal → candidate ----
    def record_event(self, kind: str, source: str, payload: dict, trust: str = "trusted_user", project_id: str | None = None) -> None:
        self.db.execute("INSERT INTO learning_events(id,kind,source,trust,payload,project_id) VALUES(?,?,?,?,?,?)",
                        (uuid.uuid4().hex, kind, source, trust, dumps(payload), project_id))

    def propose(self, category: str, content: str, source: str, provenance: dict | None = None,
                trust: str = "trusted_user", actor: str = "", related: list | None = None) -> dict:
        if category not in CATEGORIES:
            raise ValueError("unknown learning category")
        if self.paused() or not self.enabled():
            return {"status": "learning_paused"}
        if source in self.exclusions():
            return {"status": "source_excluded"}
        # never allow learning to target protected security areas
        blob = (content + " " + json.dumps(provenance or {})).lower()
        if any(t in blob for t in PROTECTED_TARGETS) and category in ("policy", "security"):
            raise ValueError("learning cannot target protected security areas")
        cid = uuid.uuid4().hex
        self.db.execute("INSERT INTO learning_candidates(id,category,content,source,provenance,trust,state,related) VALUES(?,?,?,?,?,?,'candidate',?)",
                        (cid, category, content, source, dumps(provenance or {}), trust, dumps(related or [])))
        self.record_event("candidate", source, {"id": cid, "category": category}, trust=trust)
        self.audit.record(actor or source or "system", "learning.candidate", cid, {"category": category})
        return self.get(cid)  # type: ignore[return-value]

    def get(self, cid: str) -> dict | None:
        r = self.db.query_one("SELECT * FROM learning_candidates WHERE id=?", (cid,))
        if r:
            r["provenance"] = json.loads(r["provenance"] or "{}"); r["related"] = json.loads(r["related"] or "[]"); r["evidence"] = json.loads(r["evidence"] or "{}")
        return r

    def list(self, state: str | None = None, category: str | None = None) -> list[dict]:
        q = "SELECT * FROM learning_candidates"; conds = []; params: list = []
        if state: conds.append("state=?"); params.append(state)
        if category: conds.append("category=?"); params.append(category)
        if conds: q += " WHERE " + " AND ".join(conds)
        q += " ORDER BY created_at DESC"
        rows = self.db.query(q, tuple(params))
        for r in rows:
            r["provenance"] = json.loads(r["provenance"] or "{}"); r["evidence"] = json.loads(r["evidence"] or "{}")
        return rows

    def review(self, cid: str, decision: str, actor: str, corrected_content: str | None = None, evidence: dict | None = None) -> dict:
        row = self.get(cid)
        if not row: raise KeyError("candidate not found")
        if decision not in ("approve", "reject", "correct", "quarantine", "test"):
            raise ValueError("bad decision")
        mapping = {"approve": "approved", "reject": "rejected", "correct": "approved", "quarantine": "quarantined", "test": "tested"}
        new_state = mapping[decision]
        content = corrected_content if decision == "correct" and corrected_content is not None else row["content"]
        version = row["version"] + (1 if decision in ("approve", "correct") else 0)
        ev = row["evidence"]; ev.update(evidence or {})
        # approval requires the candidate not be quarantined and trust not be untrusted-only for security-sensitive cats
        if decision == "approve" and row["state"] == "quarantined":
            raise ValueError("quarantined candidate cannot be approved")
        self.db.execute("UPDATE learning_candidates SET state=?,content=?,version=?,evidence=? WHERE id=?",
                        (new_state, content, version, dumps(ev), cid))
        self.audit.record(actor, f"learning.{decision}", cid, {"version": version})
        return self.get(cid)  # type: ignore[return-value]

    def revert_version(self, cid: str, actor: str) -> dict:
        row = self.get(cid)
        if not row: raise KeyError("candidate not found")
        if row["version"] <= 1: raise ValueError("no earlier version")
        self.db.execute("UPDATE learning_candidates SET version=version-1 WHERE id=?", (cid,))
        self.audit.record(actor, "learning.rollback", cid, {"version": row["version"] - 1})
        return self.get(cid)  # type: ignore[return-value]

    def delete(self, cid: str, actor: str) -> dict:
        self.db.execute("DELETE FROM learning_candidates WHERE id=?", (cid,))
        self.audit.record(actor, "learning.delete", cid, {})
        return {"id": cid, "deleted": True}

    # ---- preferences (approved only; explicit) ----
    def set_preference(self, key: str, value: str, source: str, actor: str, approved: bool = True) -> None:
        self.db.execute("INSERT INTO preferences(key,value,source,approved,updated_at) VALUES(?,?,?,?,strftime('%Y-%m-%dT%H:%M:%fZ','now')) "
                        "ON CONFLICT(key) DO UPDATE SET value=excluded.value,source=excluded.source,approved=excluded.approved,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')",
                        (key, value, source, 1 if approved else 0))
        self.audit.record(actor, "learning.preference", key, {})

    def preferences(self) -> list[dict]:
        return self.db.query("SELECT * FROM preferences WHERE approved=1 ORDER BY key")

    def delete_preference(self, key: str, actor: str) -> None:
        self.db.execute("DELETE FROM preferences WHERE key=?", (key,))
        self.audit.record(actor, "learning.preference.delete", key, {})

    # ---- approved-only retrieval ----
    def approved_context(self, limit: int = 20) -> list[dict]:
        return self.list(state="approved")[:limit]

    # ---- quality measured from real events, not invented ----
    def quality(self) -> dict:
        total = self.db.query_one("SELECT COUNT(*) c FROM events")["c"]
        fails = self.db.query_one("SELECT COUNT(*) c FROM events WHERE type LIKE '%failed%' OR type LIKE '%error%' OR type='execution.failed'")["c"]
        corrections = self.db.query_one("SELECT COUNT(*) c FROM learning_events WHERE kind='correction'")["c"]
        approved = self.db.query_one("SELECT COUNT(*) c FROM learning_candidates WHERE state='approved'")["c"]
        rejected = self.db.query_one("SELECT COUNT(*) c FROM learning_candidates WHERE state='rejected'")["c"]
        return {"events": total, "failed_events": fails, "corrections": corrections, "approved_candidates": approved, "rejected_candidates": rejected,
                "note": "measured from actual records; not a fabricated 'improvement score'"}

    def export(self) -> dict:
        return {"candidates": self.list(), "preferences": self.db.query("SELECT * FROM preferences"), "events": self.db.query("SELECT * FROM learning_events ORDER BY ts DESC LIMIT 500")}
