from __future__ import annotations

import json
import httpx
from fastapi.testclient import TestClient

from aegis_api.hermes_bridge import HermesBridge, parse_sse_lines, sanitize_text, _validate_loopback_url
from aegis_api.main import create_app


def _auth_headers(client: TestClient) -> dict[str, str]:
    tok = client.app.state.auth.bootstrap_admin()
    return {"Authorization": f"Bearer {tok}"}


def test_hermes_routes_require_auth(tmp_path, monkeypatch):
    monkeypatch.setenv("AEGIS_DATA_DIR", str(tmp_path / ".aegis"))
    app = create_app()
    c = TestClient(app)
    assert c.get("/api/v1/hermes/capabilities").status_code == 401
    assert c.get("/api/v1/hermes/sessions").status_code == 401
    assert c.post("/api/v1/hermes/runs", json={"message": "hi"}).status_code == 401


def test_loopback_and_sanitize_guards():
    assert _validate_loopback_url("http://127.0.0.1:8642/") == "http://127.0.0.1:8642"
    try:
        _validate_loopback_url("http://0.0.0.0:8642")
        assert False, "wildcard must fail"
    except ValueError:
        pass
    cleaned = sanitize_text("token Bearer abcdefghijklmnop and AIzaSyD1234567890abcdefg")
    assert "abcdefghijklmnop" not in cleaned
    assert "AIzaSyD" not in cleaned
    assert "[REDACTED]" in cleaned


def test_sse_parser_handles_keepalives_malformed_and_done():
    lines = [
        ": keepalive\n",
        "event: agent.tool_started\n",
        "id: ev-1\n",
        'data: {"tool":"github_search","query":"Trade Bharat"}\n',
        "\n",
        "event: agent.progress\n",
        "data: not-json-payload\n",
        "\n",
        "data: [DONE]\n",
        "\n",
    ]
    evs = parse_sse_lines(lines)
    assert len(evs) == 3
    assert evs[0]["event"] == "agent.tool_started"
    assert evs[0]["data"]["tool"] == "github_search"
    assert evs[1]["data"]["raw"] == "not-json-payload"
    assert evs[2]["event"] == "done"


def test_hermes_bridge_capabilities_runs_approvals_and_stop(tmp_path, monkeypatch):
    def handler(request: httpx.Request) -> httpx.Response:
        p = request.url.path
        if p == "/health":
            return httpx.Response(200, json={"ok": True, "version": "0.23.6"})
        if p == "/v1/capabilities":
            return httpx.Response(200, json={"runs": True, "streaming": True, "approvals": True})
        if p == "/v1/models":
            return httpx.Response(200, json={"data": [{"id": "gemini-3.5-flash-lite"}]})
        if p == "/v1/toolsets":
            return httpx.Response(200, json={"toolsets": ["terminal", "file", "web", "mcp"]})
        if p == "/v1/skills":
            return httpx.Response(200, json={"skills": ["github-clone"]})
        if p == "/v1/runs" and request.method == "POST":
            return httpx.Response(200, json={"run_id": "run-123", "session_id": "hermes-s1", "status": "running"})
        if p == "/v1/runs/run-123" and request.method == "GET":
            return httpx.Response(200, json={"run_id": "run-123", "status": "waiting_approval"})
        if p == "/v1/runs/run-123/approval" and request.method == "POST":
            return httpx.Response(200, json={"ok": True})
        if p == "/v1/runs/run-123/stop" and request.method == "POST":
            return httpx.Response(200, json={"ok": True, "status": "cancelled"})
        if p == "/v1/runs/run-123/events":
            sse = "event: agent.progress\nid: 1\ndata: {\"text\":\"Searching GitHub\"}\n\ndata: [DONE]\n\n"
            return httpx.Response(200, text=sse, headers={"content-type": "text/event-stream"})
        return httpx.Response(404, json={"detail": "not found"})

    monkeypatch.setenv("AEGIS_DATA_DIR", str(tmp_path / ".aegis"))
    app = create_app()
    app.state.hermes_bridge = HermesBridge(app.state.db, app.state.audit, transport=httpx.MockTransport(handler))
    c = TestClient(app)
    h = {"Authorization": f"Bearer {app.state.admin_token}"}

    caps = c.get("/api/v1/hermes/capabilities", headers=h).json()
    assert caps["hermes_running"] is True
    assert caps["version"] == "0.23.6"
    assert caps["model_configured"] is True
    assert caps["agent_tools_enabled"] is True

    r1 = c.post("/api/v1/hermes/runs", json={"message": "See Trade Bharat on my GitHub and clone it", "idempotency_key": "k1"}, headers=h)
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["run_id"] == "run-123"

    # Idempotency prevents duplicate run submission
    r2 = c.post("/api/v1/hermes/runs", json={"message": "See Trade Bharat on my GitHub and clone it", "idempotency_key": "k1"}, headers=h)
    assert r2.status_code == 200
    assert r2.json()["deduplicated"] is True

    status_res = c.get("/api/v1/hermes/runs/run-123", headers=h).json()
    assert status_res["status"] == "waiting_approval"

    appr = c.post("/api/v1/hermes/runs/run-123/approval", json={"approval_id": "ap-1", "decision": "approve"}, headers=h)
    assert appr.status_code == 200
    assert appr.json()["decision"] == "approve"

    stop = c.post("/api/v1/hermes/runs/run-123/stop", headers=h)
    assert stop.status_code == 200
    assert stop.json()["status"] == "cancelled"

    sess = c.get("/api/v1/hermes/sessions", headers=h).json()
    assert len(sess["sessions"]) == 1
