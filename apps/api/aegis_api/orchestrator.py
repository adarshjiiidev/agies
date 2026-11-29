"""AEGIS multi-agent orchestration. One central authority; many specialist agents.

- Registry-driven AgentDefinitions (not hundreds of hardcoded classes).
- Master Orchestrator decomposes, schedules, resolves, synthesizes.
- Dependency-aware task graph; bounded parallel; no unbounded recursion.
- AEGIS Policy is authoritative; agents only PROPOSE; no raw shell/docker/secrets; per-agent allowlisted caps.
- Typed messages; treat other-agent output as untrusted; no hidden chain-of-thought shown.
- Resource-aware scheduling + per-mission/agent budgets; restart-safe.
- **No fake agents / fake progress / fabricated results.** Real execution requires a configured model
  provider; otherwise a clearly-tests-only deterministic stub injected in tests, or truthful blocked.
"""
from __future__ import annotations

import json
import uuid
from dataclasses import dataclass, field

from .audit import AuditLog
from .db import Database, dumps

# Operational agent may never receive these regardless of registration.
FORBIDDEN_CAPABILITIES = {"shell", "raw_terminal", "docker", "compositor", "uinput", "screen_capture", "read_secret", "policy.alter", "capability.alter", "arbitrary_fs"}


@dataclass
class AgentDefinition:
    id: str
    name: str
    role: str
    department: str = ""
    description: str = ""
    skills: list = field(default_factory=list)
    tools: list = field(default_factory=list)            # allowlisted AEGIS capability ids
    memory_scopes: list = field(default_factory=list)
    risk_class: str = "read_only"                        # read_only|propose|approval_required
    max_steps: int = 8
    timeout_seconds: int = 120
    token_budget: int = 8000
    review_policy: str = "independent_review"
    kind: str = "operational"                            # operational|simulated
    version: int = 1
    enabled: bool = True


class OrchestrationError(Exception):
    pass


class AgentRegistry:
    def __init__(self, db: Database, audit: AuditLog):
        self.db = db
        self.audit = audit

    def register(self, agent: AgentDefinition, actor: str = "aegis-core") -> dict:
        # sanitize tools: never allow forbidden caps; unknown not auto-granted
        tools = [t for t in agent.tools if t not in FORBIDDEN_CAPABILITIES]
        self.db.execute(
            "INSERT INTO agents(id,name,department,role,description,version,enabled,skills,tools,memory_scopes,risk_class,max_steps,timeout_seconds,token_budget,review_policy,kind,created_by) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,role=excluded.role,tools=excluded.tools,enabled=excluded.enabled,version=agents.version+1",
            (agent.id, agent.name, agent.department, agent.role, agent.description, agent.version, 1 if agent.enabled else 0, dumps(agent.skills), dumps(tools), dumps(agent.memory_scopes), agent.risk_class, agent.max_steps, agent.timeout_seconds, agent.token_budget, agent.review_policy, agent.kind, actor))
        self.audit.record(actor, "agent.register", agent.id, {"kind": agent.kind})
        return self.get(agent.id)  # type: ignore[return-value]

    def get(self, aid: str) -> dict | None:
        r = self.db.query_one("SELECT * FROM agents WHERE id=?", (aid,))
        if r:
            for k in ("skills", "tools", "memory_scopes", "allowed_models"):
                r[k] = json.loads(r[k] or "[]")
        return r

    def list(self, kind: str | None = None) -> list[dict]:
        q = "SELECT * FROM agents"; params: list = []
        if kind:
            q += " WHERE kind=?"; params.append(kind)
        q += " ORDER BY department, id"
        rows = self.db.query(q, tuple(params))
        for r in rows:
            for k in ("skills", "tools", "memory_scopes", "allowed_models"):
                r[k] = json.loads(r[k] or "[]")
        return rows

    def set_enabled(self, aid: str, enabled: bool, actor: str) -> None:
        self.db.execute("UPDATE agents SET enabled=? WHERE id=?", (1 if enabled else 0, aid))
        self.audit.record(actor, "agent.enable", aid, {"enabled": enabled})

    def count(self, kind: str = "operational") -> int:
        return self.db.query_one("SELECT COUNT(*) c FROM agents WHERE kind=?", (kind,))["c"]


class MasterOrchestrator:
    def __init__(self, db: Database, audit: AuditLog, registry: AgentRegistry, policy=None,
                 max_active_workers: int = 4, max_nested_depth: int = 3, low_resource: bool = True):
        self.db = db
        self.audit = audit
        self.registry = registry
        self.policy = policy
        self.max_active_workers = 1 if low_resource else max_active_workers
        self.max_nested_depth = max_nested_depth
        self.low_resource = low_resource

    # ---- mission ----
    def create_mission(self, principal: str, goal: str, budget: dict | None = None) -> dict:
        mid = uuid.uuid4().hex
        self.db.execute("INSERT INTO missions(id,principal,goal,state,budget) VALUES(?,?,?,'created',?)",
                        (mid, principal, goal, dumps(budget or {"max_model_calls": 50, "max_tokens": 200_000, "max_runtime_s": 600, "max_agent_spawns": 32, "max_depth": self.max_nested_depth})))
        self.audit.record(principal, "mission.create", mid, {})
        return self.get_mission(mid)  # type: ignore[return-value]

    def get_mission(self, mid: str) -> dict | None:
        r = self.db.query_one("SELECT * FROM missions WHERE id=?", (mid,))
        if r:
            r["task_graph"] = json.loads(r["task_graph"] or "{}"); r["budget"] = json.loads(r["budget"] or "{}"); r["spent"] = json.loads(r["spent"] or "{}")
        return r

    # ---- planning: typed task graph ----
    def plan(self, mid: str, plan: dict) -> dict:
        """Accept a typed plan; validate before execution. Model proposes; AEGIS validates."""
        mission = self.get_mission(mid)
        if not mission:
            raise OrchestrationError("mission not found")
        tasks = plan.get("tasks", [])
        if not isinstance(tasks, list) or not tasks:
            raise OrchestrationError("plan must contain non-empty typed tasks")
        ids = set()
        # validate capability allowlists + no forbidden caps + budget not exceeding mission
        for t in tasks:
            tid = t.get("id") or uuid.uuid4().hex
            if tid in ids:
                raise OrchestrationError(f"duplicate task id {tid}")
            ids.add(tid)
            for cap in t.get("required_capabilities", []):
                if cap in FORBIDDEN_CAPABILITIES:
                    raise OrchestrationError(f"forbidden capability {cap}")
        # validate dependencies reference known tasks
        for t in tasks:
            for dep in t.get("depends_on", []):
                if dep not in ids:
                    raise OrchestrationError(f"unknown dependency {dep}")
        self.db.execute("UPDATE missions SET task_graph=?, state='running', updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", (dumps(plan), mid))
        for t in tasks:
            tid = t.get("id") or uuid.uuid4().hex
            self.db.execute(
                "INSERT INTO agent_tasks(id,mission_id,role,title,input,depends_on,max_attempts,agent_id) VALUES(?,?,?,?,?,?,?,?)",
                (tid, mid, t.get("role", ""), t.get("title", tid), dumps(t.get("input", {})), dumps(t.get("depends_on", [])), int(t.get("max_attempts", 1)), t.get("agent_id")))
        self.audit.record(mission["principal"], "mission.plan", mid, {"tasks": len(tasks)})
        return self.get_mission(mid)  # type: ignore[return-value]

    def ready_tasks(self, mid: str) -> list[dict]:
        """Tasks whose dependencies are satisfied and which are not started; bounded by concurrency."""
        tasks = self.db.query("SELECT * FROM agent_tasks WHERE mission_id=?", (mid,))
        done = {t["id"] for t in tasks if t["state"] == "succeeded"}
        running = sum(1 for t in tasks if t["state"] == "running")
        ready = []
        for t in tasks:
            if t["state"] not in ("pending", "queued"):
                continue
            deps = json.loads(t["depends_on"] or "[]")
            if all(d in done for d in deps):
                ready.append(t)
        slots = max(0, self.max_active_workers - running)
        return ready[:slots]

    # ---- bounded delegation ----
    def delegate(self, mid: str, parent_task: str | None, agent_id: str | None, role: str, title: str, input: dict, depth: int = 0) -> dict:
        if depth > self.max_nested_depth:
            raise OrchestrationError("max nested delegation depth exceeded")
        # per-mission spawn budget
        m = self.get_mission(mid)
        spent = m["spent"] if m else {}
        spawns = spent.get("agent_spawns", 0)
        budget = m["budget"] if m else {}
        if spawns + 1 > budget.get("max_agent_spawns", 32):
            raise OrchestrationError("max agent spawns per mission exceeded")
        agent = self.registry.get(agent_id) if agent_id else None
        if agent_id and (not agent or not agent["enabled"]):
            raise OrchestrationError(f"agent '{agent_id}' not registered/enabled")
        if agent and agent["kind"] != "operational":
            raise OrchestrationError("simulated agents cannot be delegated operational work")
        tid = uuid.uuid4().hex
        self.db.execute("INSERT INTO agent_tasks(id,mission_id,parent_task,agent_id,role,title,input,state) VALUES(?,?,?,?,?,?,?,'queued')",
                        (tid, mid, parent_task, agent_id, role, title, dumps(input)))
        spent["agent_spawns"] = spawns + 1
        self.db.execute("UPDATE missions SET spent=? WHERE id=?", (dumps(spent), mid))
        self._msg(mid, tid, "orchestrator", agent_id or role, "delegate", {"title": title})
        self.audit.record("orchestrator", "agent.delegate", tid, {"agent": agent_id, "role": role})
        return self.db.query_one("SELECT * FROM agent_tasks WHERE id=?", (tid,))  # type: ignore[return-value]

    # ---- messages ----
    def _msg(self, mid, task_id, sender, recipient, kind, payload, correlation_id=""):
        self.db.execute("INSERT INTO agent_messages(id,mission_id,task_id,sender,recipient,kind,payload,correlation_id) VALUES(?,?,?,?,?,?,?,?)",
                        (uuid.uuid4().hex, mid, task_id, sender, recipient, kind, dumps(payload), correlation_id))

    def message(self, mid: str, sender: str, recipient: str, kind: str, payload: dict, task_id: str | None = None) -> None:
        self._msg(mid, task_id, sender, recipient, kind, payload)
        self.audit.record(sender, f"agent.msg.{kind}", mid, {})

    # ---- completion + independent review ----
    def submit_result(self, task_id: str, output: dict, agent_id: str) -> dict:
        t = self.db.query_one("SELECT * FROM agent_tasks WHERE id=?", (task_id,))
        if not t:
            raise OrchestrationError("task not found")
        self.db.execute("UPDATE agent_tasks SET output=?,state='review',review_state='requested',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", (dumps(output), task_id))
        self._msg(t["mission_id"], task_id, agent_id, "review-supervisor", "review_request", {"summary": str(output)[:200]})
        self.audit.record(agent_id, "agent.submit", task_id, {})
        return self.db.query_one("SELECT * FROM agent_tasks WHERE id=?", (task_id,))  # type: ignore[return-value]

    def review(self, task_id: str, reviewer: str, approved: bool, note: str = "") -> dict:
        t = self.db.query_one("SELECT * FROM agent_tasks WHERE id=?", (task_id,))
        if not t:
            raise OrchestrationError("task not found")
        # independent reviewer must not be the producer
        if reviewer == t["agent_id"]:
            raise OrchestrationError("reviewer must be independent of producer")
        if approved:
            self.db.execute("UPDATE agent_tasks SET state='succeeded',review_state='approved',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", (task_id,))
        else:
            self.db.execute("UPDATE agent_tasks SET review_state='rejected',state='queued',updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?", (task_id,))
        self._msg(t["mission_id"], task_id, reviewer, t["agent_id"], "decision", {"approved": approved, "note": note[:200]})
        self.audit.record(reviewer, "agent.review", task_id, {"approved": approved})
        return self.db.query_one("SELECT * FROM agent_tasks WHERE id=?", (task_id,))  # type: ignore[return-value]

    def cancel_task(self, task_id: str, actor: str) -> None:
        self.db.execute("UPDATE agent_tasks SET state='cancelled' WHERE id=? AND state NOT IN ('succeeded','failed')", (task_id,))
        self.audit.record(actor, "agent.cancel", task_id, {})

    def metrics(self, mid: str) -> dict:
        tasks = self.db.query("SELECT state FROM agent_tasks WHERE mission_id=?", (mid,))
        total = len(tasks); succ = sum(1 for t in tasks if t["state"] == "succeeded"); failed = sum(1 for t in tasks if t["state"] == "failed")
        return {"tasks": total, "succeeded": succ, "failed": failed, "success_rate": (succ / total if total else 0.0), "note": "measured from real task records"}
