from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from ..deps import require_principal
from ..simulation import SimulationBoundary

router = APIRouter(tags=["agents"])

# ---------- agents ----------
@router.get("/agents")
def list_agents(kind: str | None = None, request: Request = None, principal: str = Depends(require_principal)):  # noqa
    return {"agents": request.app.state.orchestrator.registry.list(kind), "counts": {"operational": request.app.state.orchestrator.registry.count("operational"), "simulated": request.app.state.orchestrator.registry.count("simulated")}}

@router.get("/agents/{aid}")
def get_agent(aid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.orchestrator.registry.get(aid) or {}

@router.post("/agents/{aid}/enabled")
def set_enabled(aid: str, enabled: bool, request: Request, principal: str = Depends(require_principal)):
    request.app.state.orchestrator.registry.set_enabled(aid, enabled, principal); return {"ok": True}

class MissionCreate(BaseModel):
    goal: str
    budget: dict = {}

@router.post("/missions")
def create_mission(body: MissionCreate, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.orchestrator.create_mission(principal, body.goal, body.budget)

@router.get("/missions/{mid}")
def get_mission(mid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.orchestrator.get_mission(mid) or {}

class Plan(BaseModel):
    tasks: list

@router.post("/missions/{mid}/plan")
def plan(mid: str, body: Plan, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.orchestrator.plan(mid, body.model_dump())
    except Exception as e:
        raise HTTPException(400, str(e))

@router.get("/missions/{mid}/ready")
def ready(mid: str, request: Request, principal: str = Depends(require_principal)):
    return {"ready": request.app.state.orchestrator.ready_tasks(mid)}

@router.get("/missions/{mid}/metrics")
def metrics(mid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.orchestrator.metrics(mid)

@router.post("/missions/{mid}/cancel-task/{tid}")
def cancel_task(mid: str, tid: str, request: Request, principal: str = Depends(require_principal)):
    request.app.state.orchestrator.cancel_task(tid, principal); return {"ok": True}

class Review(BaseModel):
    reviewer: str
    approved: bool
    note: str = ""

@router.post("/tasks/{tid}/review")
def review(tid: str, body: Review, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.orchestrator.review(tid, body.reviewer, body.approved, body.note)
    except Exception as e:
        raise HTTPException(400, str(e))

# ---------- simulations (separate synthetic boundary) ----------
sim_router = APIRouter(prefix="/simulations", tags=["simulations"])

class SimCreate(BaseModel):
    name: str
    engine: str = "none"
    config: dict = {}
    scope: dict = {}
    seeds: list = []

@sim_router.post("")
def sim_create(body: SimCreate, request: Request, principal: str = Depends(require_principal)):
    sim: SimulationBoundary = request.app.state.simulation
    try:
        return sim.create(body.name, principal, body.engine, body.config, body.scope, body.seeds)
    except ValueError as e:
        raise HTTPException(400, str(e))

@sim_router.get("")
def sim_list(request: Request, principal: str = Depends(require_principal)):
    return {"simulations": request.app.state.simulation.list()}

@sim_router.get("/engine/{engine}/status")
def engine_status(engine: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.simulation.engine_status(engine)

@sim_router.post("/{sid}/start")
def sim_start(sid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.simulation.start(sid, principal)

@sim_router.post("/{sid}/stop")
def sim_stop(sid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.simulation.stop(sid, principal)
