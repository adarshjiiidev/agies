"""Multi-agent workforce + simulation separation. Real, tested; no fake agents/progress; no unbounded recursion."""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "apps" / "api"))

from fastapi.testclient import TestClient
from aegis_api.main import create_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("AEGIS_DATA_DIR", str(tmp_path / ".aegis"))
    app = create_app(); c = TestClient(app); c.app_token = app.state.admin_token; return c


def auth(c): return {"Authorization": "Bearer " + c.app_token}


def test_workforce_registered(client):
    h = auth(client); d = client.get("/api/v1/agents", headers=h).json()
    assert d["counts"]["operational"] >= 100 and d["counts"]["simulated"] == 0
    # no agent has forbidden caps
    for a in d["agents"]:
        for t in a["tools"]:
            assert t not in {"shell", "raw_terminal", "docker", "compositor", "uinput", "read_secret", "policy.alter", "arbitrary_fs"}
        assert a["kind"] == "operational"
    assert any(a["id"] == "master-orchestrator" for a in d["agents"])
    assert any(a["id"] == "pentagi-coordinator" for a in d["agents"])


def test_mission_typed_plan_validation(client):
    h = auth(client)
    mid = client.post("/api/v1/missions", json={"goal": "research X"}, headers=h).json()["id"]
    # unknown dependency rejected
    r = client.post(f"/api/v1/missions/{mid}/plan", json={"tasks": [{"id": "a", "title": "A", "depends_on": ["zzz"]}]}, headers=h)
    assert r.status_code == 400
    # forbidden capability rejected
    r = client.post(f"/api/v1/missions/{mid}/plan", json={"tasks": [{"id": "a", "title": "A", "required_capabilities": ["docker"]}]}, headers=h)
    assert r.status_code == 400
    # valid typed plan with dependency graph
    plan = {"tasks": [{"id": "a", "title": "gather", "role": "research-web", "agent_id": "research-web-research"},
                      {"id": "b", "title": "verify", "depends_on": ["a"]}]}
    # pick a real registered agent id for a
    agents = client.get("/api/v1/agents", headers=h).json()["agents"]; aid = agents[0]["id"]
    plan["tasks"][0]["agent_id"] = aid
    m = client.post(f"/api/v1/missions/{mid}/plan", json=plan, headers=h).json(); assert m["state"] == "running"
    # readiness: only 'a' ready (b depends on a)
    ready = client.get(f"/api/v1/missions/{mid}/ready", headers=h).json()["ready"]
    ids = {t["id"] for t in ready}; assert "a" in ids and "b" not in ids


def test_independent_review_required(client):
    h = auth(client); o = client.app.state.orchestrator  # noqa
    mid = client.post("/api/v1/missions", json={"goal": "g"}, headers=h).json()["id"]
    agents = client.get("/api/v1/agents", headers=h).json()["agents"]; aid = agents[0]["id"]
    client.post(f"/api/v1/missions/{mid}/plan", json={"tasks": [{"id": "a", "title": "t", "agent_id": aid}]}, headers=h)
    tid = "a"
    client.app.state.orchestrator.submit_result(tid, {"ok": True}, aid)
    # self-review rejected (reviewer must be independent of producer)
    assert client.post(f"/api/v1/tasks/{tid}/review", json={"reviewer": aid, "approved": True}, headers=h).status_code == 400
    # independent reviewer approves
    r = client.post(f"/api/v1/tasks/{tid}/review", json={"reviewer": "quality-judge", "approved": True}, headers=h)
    assert r.status_code == 200 and r.json()["state"] == "succeeded" and r.json()["review_state"] == "approved"


def test_bounded_delegation_and_budget(client):
    h = auth(client); o = client.app.state.orchestrator  # noqa
    mid = client.post("/api/v1/missions", json={"goal": "g", "budget": {"max_agent_spawns": 2}}, headers=h).json()["id"]
    for i in range(2):
        o.delegate(mid, None, None, "research", f"t{i}", {}, depth=0)
    with pytest.raises(Exception):
        o.delegate(mid, None, None, "research", "t3", {}, depth=0)  # spawn budget exceeded
    with pytest.raises(Exception):
        o.delegate(mid, None, None, "research", "t", {}, depth=99)  # depth exceeded


def test_simulated_agents_separate_and_no_tools(client):
    h = auth(client)
    # create simulation; engine 'none' only available; mirofish/oasis blocked honestly
    s = client.post("/api/v1/simulations", json={"name": "scenario", "engine": "none", "seeds": ["note"], "scope": {}}, headers=h).json()
    assert s["engine"] == "none"
    assert client.get("/api/v1/simulations/engine/mirofish/status", headers=h).json()["status"] == "blocked"
    assert client.get("/api/v1/simulations/engine/oasis/status", headers=h).json()["status"] == "blocked"
    # mirofish start truthfully blocked, not fake
    sid = client.post("/api/v1/simulations", json={"name": "m", "engine": "mirofish"}, headers=h).json()["id"]
    r = client.post(f"/api/v1/simulations/{sid}/start", headers=h).json(); assert r["started"] is False and r["status"] == "blocked"
    # simulated agents are not in operational registry
    agents = client.get("/api/v1/agents", params={"kind": "operational"}, headers=h).json()["agents"]
    assert all(a["kind"] == "operational" for a in agents)


def test_metrics_measured(client):
    h = auth(client)
    mid = client.post("/api/v1/missions", json={"goal": "g"}, headers=h).json()["id"]
    m = client.get(f"/api/v1/missions/{mid}/metrics", headers=h).json(); assert m["tasks"] == 0 and "measured" in m["note"]
