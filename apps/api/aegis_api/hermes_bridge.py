"""AEGIS FastAPI -> NousResearch Hermes Agent Governance Bridge.

AEGIS FastAPI remains the sole authentication, session, policy, SafeFS,
approval, memory, and audit authority. Hermes runs on loopback only
(default http://127.0.0.1:8642) authenticated via a server-side API_SERVER_KEY
read from ~/.config/aegis/hermes.env or AEGIS_HERMES_API_KEY (never exposed
to frontend, QML, logs, or audit metadata).
"""
from __future__ import annotations

import json
import os
import re
import uuid
from pathlib import Path
from typing import Any, AsyncIterator
from urllib.parse import urlparse

import httpx

from .audit import AuditLog
from .db import Database

DEFAULT_HERMES_URL = "http://127.0.0.1:8642"
HERMES_ENV_PATH = Path.home() / ".config" / "aegis" / "hermes.env"
MAX_OUTPUT_CHARS = 8000

_SECRET_RE = re.compile(
    r"(sk-[A-Za-z0-9_-]{10,}|AIza[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{10,}|gho_[A-Za-z0-9]{10,}|Bearer\s+[A-Za-z0-9._-]{12,})",
    re.IGNORECASE,
)


def sanitize_text(text: Any, max_len: int = MAX_OUTPUT_CHARS) -> str:
    s = str(text or "")
    s = _SECRET_RE.sub("[REDACTED]", s)
    if len(s) > max_len:
        return s[:max_len] + "...[truncated]"
    return s


def _validate_loopback_url(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in ("http", "https") or parsed.hostname not in ("127.0.0.1", "localhost", "::1"):
        raise ValueError("hermes_url must be loopback-only (127.0.0.1/localhost)")
    return url.rstrip("/")


def load_hermes_config() -> tuple[str, str]:
    url = os.environ.get("AEGIS_HERMES_URL", DEFAULT_HERMES_URL)
    key = os.environ.get("AEGIS_HERMES_API_KEY", "").strip()
    if HERMES_ENV_PATH.exists():
        try:
            for line in HERMES_ENV_PATH.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                v = v.strip().strip('"').strip("'")
                if k == "API_SERVER_KEY" and not key:
                    key = v
                elif k == "API_SERVER_URL" and os.environ.get("AEGIS_HERMES_URL") is None:
                    url = v
        except OSError:
            pass
    return _validate_loopback_url(url), key


def parse_sse_lines(lines: list[str]) -> list[dict[str, Any]]:
    """Parse SSE event lines safely, ignoring keepalives and malformed payloads."""
    events: list[dict[str, Any]] = []
    cur_event = "message"
    cur_id = ""
    data_parts: list[str] = []

    def flush() -> None:
        nonlocal cur_event, cur_id, data_parts
        if not data_parts:
            cur_event = "message"
            cur_id = ""
            return
        raw_data = "\n".join(data_parts).strip()
        data_parts = []
        if raw_data == "[DONE]":
            events.append({"event": "done", "id": cur_id, "data": {}})
            cur_event = "message"
            cur_id = ""
            return
        try:
            parsed = json.loads(raw_data)
        except Exception:
            parsed = {"raw": sanitize_text(raw_data, 1000)}
        events.append({"event": cur_event or "message", "id": cur_id, "data": parsed})
        cur_event = "message"
        cur_id = ""

    for raw in lines:
        line = raw.rstrip("\r\n")
        if line == "":
            flush()
            continue
        if line.startswith(":"):
            continue  # SSE keepalive comment
        if line.startswith("event:"):
            cur_event = line[6:].strip()
        elif line.startswith("id:"):
            cur_id = line[3:].strip()
        elif line.startswith("data:"):
            data_parts.append(line[5:].lstrip())
    flush()
    return events


class HermesBridge:
    def __init__(self, db: Database, audit: AuditLog, transport: httpx.AsyncBaseTransport | None = None):
        self.db = db
        self.audit = audit
        self._transport = transport
        self._ensure_tables()

    def _ensure_tables(self) -> None:
        self.db.execute(
            """CREATE TABLE IF NOT EXISTS hermes_sessions (
                aegis_session_id TEXT PRIMARY KEY,
                hermes_session_id TEXT NOT NULL,
                principal_id TEXT NOT NULL,
                project_id TEXT NOT NULL DEFAULT '',
                active_run_id TEXT NOT NULL DEFAULT '',
                active_turn_id TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
            )"""
        )
        self.db.execute(
            """CREATE TABLE IF NOT EXISTS hermes_runs (
                run_id TEXT PRIMARY KEY,
                aegis_session_id TEXT NOT NULL,
                hermes_session_id TEXT NOT NULL,
                principal_id TEXT NOT NULL,
                turn_id TEXT NOT NULL,
                idempotency_key TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'queued',
                summary TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
                updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
            )"""
        )

    def _client(self, timeout: float = 20.0) -> tuple[httpx.AsyncClient, dict[str, str]]:
        base_url, key = load_hermes_config()
        headers = {"Accept": "application/json"}
        if key:
            headers["Authorization"] = f"Bearer {key}"
        kwargs: dict[str, Any] = {"base_url": base_url, "timeout": timeout}
        if self._transport is not None:
            kwargs["transport"] = self._transport
        return httpx.AsyncClient(**kwargs), headers

    async def capabilities(self, principal: str) -> dict[str, Any]:
        base_url, key = load_hermes_config()
        report: dict[str, Any] = {
            "hermes_url": base_url,
            "api_key_configured": bool(key),
            "hermes_running": False,
            "api_available": False,
            "model_configured": False,
            "agent_tools_enabled": False,
            "version": None,
            "models": [],
            "toolsets": [],
            "skills": [],
            "capabilities": {},
        }
        client, headers = self._client(timeout=5.0)
        async with client:
            for ep, target in [
                ("/health", "health"),
                ("/v1/capabilities", "capabilities"),
                ("/v1/models", "models"),
                ("/v1/toolsets", "toolsets"),
                ("/v1/skills", "skills"),
            ]:
                try:
                    r = await client.get(ep, headers=headers)
                    if r.status_code == 200:
                        data = r.json()
                        if target == "health":
                            report["hermes_running"] = True
                            report["api_available"] = True
                            report["version"] = data.get("version")
                        elif target == "capabilities":
                            report["capabilities"] = data
                        elif target == "models":
                            models = data.get("data", data.get("models", []))
                            report["models"] = models
                            report["model_configured"] = len(models) > 0
                        elif target == "toolsets":
                            ts = data.get("toolsets", data.get("data", []))
                            report["toolsets"] = ts
                            report["agent_tools_enabled"] = len(ts) > 0
                        elif target == "skills":
                            report["skills"] = data.get("skills", data.get("data", []))
                except Exception:
                    continue
        self.audit.record(principal, "hermes.capabilities_checked", "hermes", {
            "running": report["hermes_running"],
            "model_configured": report["model_configured"],
        })
        return report

    def get_or_create_mapping(self, principal: str, aegis_session_id: str | None, project_id: str = "") -> dict[str, Any]:
        sid = (aegis_session_id or "").strip() or uuid.uuid4().hex
        row = self.db.query_one(
            "SELECT * FROM hermes_sessions WHERE aegis_session_id=? AND principal_id=?",
            (sid, principal),
        )
        if row:
            return row
        hsid = f"hermes-{sid[:16]}"
        self.db.execute(
            "INSERT INTO hermes_sessions(aegis_session_id,hermes_session_id,principal_id,project_id) VALUES(?,?,?,?)",
            (sid, hsid, principal, project_id or ""),
        )
        return self.db.query_one("SELECT * FROM hermes_sessions WHERE aegis_session_id=?", (sid,)) or {
            "aegis_session_id": sid,
            "hermes_session_id": hsid,
            "principal_id": principal,
            "project_id": project_id or "",
            "active_run_id": "",
            "active_turn_id": "",
        }

    async def submit_run(
        self,
        principal: str,
        message: str,
        aegis_session_id: str | None = None,
        project_id: str = "",
        model: str | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        clean_msg = message.strip()
        if not clean_msg:
            raise ValueError("empty_message")

        if idempotency_key:
            existing = self.db.query_one(
                "SELECT * FROM hermes_runs WHERE idempotency_key=? AND principal_id=?",
                (idempotency_key, principal),
            )
            if existing:
                return {"ok": True, "deduplicated": True, **existing}

        mapping = self.get_or_create_mapping(principal, aegis_session_id, project_id)
        turn_id = uuid.uuid4().hex[:16]
        client, headers = self._client(timeout=20.0)
        payload: dict[str, Any] = {
            "session_id": mapping["hermes_session_id"],
            "input": clean_msg,
            "metadata": {
                "aegis_session_id": mapping["aegis_session_id"],
                "principal": principal,
                "project_id": project_id,
                "turn_id": turn_id,
            },
        }
        if model:
            payload["model"] = model
        if idempotency_key:
            headers["Idempotency-Key"] = idempotency_key

        async with client:
            r = await client.post("/v1/runs", json=payload, headers=headers)
            if r.status_code >= 400:
                self.audit.record(principal, "hermes.run_failed", mapping["aegis_session_id"], {"status": r.status_code})
                return {
                    "ok": False,
                    "error": f"hermes_http_{r.status_code}",
                    "detail": sanitize_text(r.text, 400),
                    "aegis_session_id": mapping["aegis_session_id"],
                }
            data = r.json()

        run_id = str(data.get("run_id") or data.get("id") or uuid.uuid4().hex)
        hermes_sid = str(data.get("session_id") or mapping["hermes_session_id"])
        status = str(data.get("status") or "running")
        self.db.execute(
            "INSERT OR REPLACE INTO hermes_runs(run_id,aegis_session_id,hermes_session_id,principal_id,turn_id,idempotency_key,status) VALUES(?,?,?,?,?,?,?)",
            (run_id, mapping["aegis_session_id"], hermes_sid, principal, turn_id, idempotency_key or "", status),
        )
        self.db.execute(
            "UPDATE hermes_sessions SET hermes_session_id=?, active_run_id=?, active_turn_id=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE aegis_session_id=?",
            (hermes_sid, run_id, turn_id, mapping["aegis_session_id"]),
        )
        self.audit.record(principal, "hermes.run_submitted", run_id, {
            "aegis_session_id": mapping["aegis_session_id"],
            "turn_id": turn_id,
        })
        return {
            "ok": True,
            "run_id": run_id,
            "aegis_session_id": mapping["aegis_session_id"],
            "hermes_session_id": hermes_sid,
            "turn_id": turn_id,
            "status": status,
        }

    async def get_run(self, principal: str, run_id: str) -> dict[str, Any] | None:
        row = self.db.query_one("SELECT * FROM hermes_runs WHERE run_id=? AND principal_id=?", (run_id, principal))
        if not row:
            return None
        client, headers = self._client(timeout=10.0)
        async with client:
            try:
                r = await client.get(f"/v1/runs/{run_id}", headers=headers)
                if r.status_code == 200:
                    remote = r.json()
                    status = str(remote.get("status") or row["status"])
                    self.db.execute(
                        "UPDATE hermes_runs SET status=?, updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE run_id=?",
                        (status, run_id),
                    )
                    row["status"] = status
                    row["remote"] = {k: v for k, v in remote.items() if k not in ("api_key", "secret", "token")}
            except Exception as e:
                row["remote_error"] = sanitize_text(str(e), 200)
        return row

    async def stop_run(self, principal: str, run_id: str) -> dict[str, Any]:
        row = self.db.query_one("SELECT * FROM hermes_runs WHERE run_id=? AND principal_id=?", (run_id, principal))
        if not row:
            return {"ok": False, "error": "run_not_found"}
        client, headers = self._client(timeout=10.0)
        async with client:
            r = await client.post(f"/v1/runs/{run_id}/stop", json={}, headers=headers)
            ok = r.status_code < 400
        if ok:
            self.db.execute("UPDATE hermes_runs SET status='cancelled', updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE run_id=?", (run_id,))
        self.audit.record(principal, "hermes.run_stopped", run_id, {"ok": ok})
        return {"ok": ok, "run_id": run_id, "status": "cancelled" if ok else row["status"]}

    async def resolve_approval(self, principal: str, run_id: str, approval_id: str, decision: str) -> dict[str, Any]:
        if decision not in ("approve", "deny"):
            raise ValueError("decision must be 'approve' or 'deny'")
        row = self.db.query_one("SELECT * FROM hermes_runs WHERE run_id=? AND principal_id=?", (run_id, principal))
        if not row:
            return {"ok": False, "error": "run_not_found"}
        client, headers = self._client(timeout=10.0)
        async with client:
            r = await client.post(
                f"/v1/runs/{run_id}/approval",
                json={"approval_id": approval_id, "decision": decision, "approved": decision == "approve"},
                headers=headers,
            )
            ok = r.status_code < 400
        self.audit.record(principal, "hermes.approval_resolved", run_id, {"approval_id": approval_id, "decision": decision, "ok": ok})
        return {"ok": ok, "run_id": run_id, "approval_id": approval_id, "decision": decision}

    def list_sessions(self, principal: str) -> list[dict[str, Any]]:
        return self.db.query(
            "SELECT aegis_session_id, hermes_session_id, project_id, active_run_id, active_turn_id, updated_at FROM hermes_sessions WHERE principal_id=? ORDER BY updated_at DESC LIMIT 50",
            (principal,),
        )

    async def stream_events(self, principal: str, run_id: str) -> AsyncIterator[dict[str, Any]]:
        row = self.db.query_one("SELECT * FROM hermes_runs WHERE run_id=? AND principal_id=?", (run_id, principal))
        if not row:
            yield {"event": "agent.run_failed", "data": {"error": "run_not_found"}}
            return
        client, headers = self._client(timeout=60.0)
        seen_ids: set[str] = set()
        async with client:
            async with client.stream("GET", f"/v1/runs/{run_id}/events", headers=headers) as resp:
                buf: list[str] = []
                async for line in resp.aiter_lines():
                    buf.append(line)
                    if line == "":
                        for ev in parse_sse_lines(buf):
                            eid = ev.get("id") or ""
                            if eid and eid in seen_ids:
                                continue
                            if eid:
                                seen_ids.add(eid)
                            yield ev
                        buf = []
                if buf:
                    for ev in parse_sse_lines(buf):
                        yield ev
