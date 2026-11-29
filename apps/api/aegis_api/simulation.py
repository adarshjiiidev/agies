"""Separate synthetic simulation boundary (MiroFish / OASIS). 

Simulated agents are NOT operational agents. They cannot access host fs, AEGIS tools,
secrets, memory, external messaging, real social accounts, desktop input, or PentAGI.
Simulation store is separate. Runtime adapters are honest: NOT_CONFIGURED/BLOCKED unless verified.

MiroFish (AGPL-3.0, backend Flask, python>=3.11,<3.13; separate runtime; see sources/mirofish-reference)
and OASIS (Apache-2.0, camel-oasis 0.2.6; see sources/oasis-reference) are kept as isolated references,
NOT merged into AEGIS core; license review required. We do NOT claim live MiroFish/OASIS works here.
"""
from __future__ import annotations

import json
import uuid

from .audit import AuditLog
from .db import Database, dumps

ENGINES = {"none", "mirofish", "oasis"}


class SimulationBoundary:
    def __init__(self, db: Database, audit: AuditLog):
        self.db = db
        self.audit = audit

    def create(self, name: str, actor: str, engine: str = "none", config: dict | None = None, scope: dict | None = None, seeds: list | None = None) -> dict:
        if engine not in ENGINES:
            raise ValueError("unknown simulation engine")
        sid = uuid.uuid4().hex
        # only explicitly provided seeds; never silently ingest all memory/projects
        cfg = dict(config or {}); cfg["seeds"] = seeds or []
        self.db.execute("INSERT INTO simulations(id,name,engine,state,config,scope,created_by) VALUES(?,?,?,'draft',?,?,?)",
                        (sid, name, engine, dumps(cfg), dumps(scope or {}), actor))
        self.audit.record(actor, "simulation.create", sid, {"engine": engine})
        return self.get(sid)  # type: ignore[return-value]

    def get(self, sid: str) -> dict | None:
        r = self.db.query_one("SELECT * FROM simulations WHERE id=?", (sid,))
        if r:
            r["config"] = json.loads(r["config"] or "{}"); r["scope"] = json.loads(r["scope"] or "{}")
        return r

    def list(self) -> list[dict]:
        return self.db.query("SELECT * FROM simulations ORDER BY created_at DESC")

    def engine_status(self, engine: str) -> dict:
        """Truthful. Adapters present; live runtime NOT verified in this environment."""
        if engine == "none":
            return {"engine": "none", "status": "available", "note": "isolated in-memory scaffold only; no real social simulation"}
        return {"engine": engine, "status": "blocked",
                "detail": ("MiroFish runtime requires separate Python 3.11-3.12 + its deps + a configured model + (optional Zep/OASIS); not verified; license AGPL-3.0 review; not merged."
                           if engine == "mirofish" else
                           "OASIS runtime (camel-oasis) requires its own isolated env + a model; not verified; Apache-2.0; not merged."),
                "source": f"sources/{'mirofish-reference' if engine=='mirofish' else 'oasis-reference'}"}

    def start(self, sid: str, actor: str) -> dict:
        sim = self.get(sid)
        if not sim: raise KeyError("simulation not found")
        st = self.engine_status(sim["engine"])
        if st["status"] != "available":
            self.db.execute("UPDATE simulations SET state='failed' WHERE id=?", (sid,))
            self.audit.record(actor, "simulation.start.blocked", sid, {"engine": sim["engine"]})
            return {"id": sid, "started": False, **st}
        self.db.execute("UPDATE simulations SET state='running' WHERE id=?", (sid,))
        self.audit.record(actor, "simulation.start", sid, {})
        return {"id": sid, "started": True}

    def stop(self, sid: str, actor: str) -> dict:
        self.db.execute("UPDATE simulations SET state='cancelled' WHERE id=? AND state='running'", (sid,))
        self.audit.record(actor, "simulation.stop", sid, {})
        return {"id": sid, "stopped": True}
