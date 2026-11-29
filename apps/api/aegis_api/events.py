"""Unified AEGIS event model + restart-safe task lifecycle + simple event bus for SSE."""
from __future__ import annotations

import asyncio
import json
import uuid

from .db import Database, dumps


class EventBus:
    def __init__(self, db: Database):
        self.db = db
        self._subscribers: list[asyncio.Queue] = []

    def emit(self, type_: str, payload: dict, actor: str = "", correlation_id: str = "") -> str:
        event_id = uuid.uuid4().hex
        self.db.execute("INSERT INTO events(event_id,type,actor,payload,correlation_id) VALUES(?,?,?,?,?)",
                        (event_id, type_, actor, dumps(payload), correlation_id))
        msg = {"event_id": event_id, "type": type_, "actor": actor, "payload": payload, "correlation_id": correlation_id}
        for q in list(self._subscribers):
            try:
                q.put_nowait(msg)
            except asyncio.QueueFull:
                pass
        return event_id

    def subscribe(self) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue(maxsize=1000)
        self._subscribers.append(q)
        return q

    def unsubscribe(self, q: asyncio.Queue) -> None:
        if q in self._subscribers:
            self._subscribers.remove(q)

    def recent(self, limit: int = 100) -> list[dict]:
        return self.db.query("SELECT * FROM events ORDER BY seq DESC LIMIT ?", (limit,))


class TaskStore:
    """Restart-safe pending-task handling. Leases + cancellation + interrupted recovery."""

    def __init__(self, db: Database, events: EventBus):
        self.db = db
        self.events = events

    def recover_on_startup(self) -> int:
        """Any task left 'running' with an expired lease becomes 'interrupted' (not silently lost)."""
        cur = self.db.execute(
            "UPDATE tasks SET state='interrupted', updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') "
            "WHERE state='running' AND (lease_expires_at IS NULL OR lease_expires_at < strftime('%Y-%m-%dT%H:%M:%fZ','now'))"
        )
        n = cur.rowcount
        if n:
            self.events.emit("task.recovered", {"count": n}, actor="aegis-core")
        return n

    def create(self, principal: str, title: str, plan: dict | None = None) -> dict:
        tid = uuid.uuid4().hex
        self.db.execute("INSERT INTO tasks(id,principal_id,title,state,plan) VALUES(?,?,?,'pending',?)",
                        (tid, principal, title, dumps(plan or {})))
        self.events.emit("task.created", {"id": tid, "title": title}, actor=principal)
        return self.get(tid)  # type: ignore[return-value]

    def get(self, tid: str) -> dict | None:
        return self.db.query_one("SELECT * FROM tasks WHERE id=?", (tid,))

    def list(self, principal: str | None = None) -> list[dict]:
        if principal:
            return self.db.query("SELECT * FROM tasks WHERE principal_id=? ORDER BY created_at DESC", (principal,))
        return self.db.query("SELECT * FROM tasks ORDER BY created_at DESC")

    def cancel(self, tid: str, actor: str) -> dict:
        self.db.execute("UPDATE tasks SET state='cancelled', updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND state NOT IN ('succeeded','failed')", (tid,))
        self.events.emit("task.cancelled", {"id": tid}, actor=actor)
        return self.get(tid)  # type: ignore[return-value]
