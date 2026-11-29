"""Authenticated PentAGI boundary. AEGIS enforces approval/scope; PentAGI keeps own store."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request

from aegis_contracts import PentagiEngagementCreate, PentagiStart

from ..deps import require_principal
from ..pentagi import CAP_START
from ..policy import PolicyError

router = APIRouter(prefix="/pentagi", tags=["pentagi"])


def _err(e: PolicyError):
    return HTTPException(403, {"code": e.code, "message": e.message})


@router.get("/health")
def health(request: Request, principal: str = Depends(require_principal)):
    return request.app.state.pentagi.health()


@router.get("/worker-config")
def worker_config(request: Request, principal: str = Depends(require_principal)):
    return request.app.state.pentagi.worker_config_preview()


@router.post("/engagements")
def create(body: PentagiEngagementCreate, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.pentagi.create_engagement(body.name, body.scope, body.authorization_basis, body.budgets, body.expires_at, principal)
    except PolicyError as e:
        raise _err(e)


@router.get("/engagements")
def list_engagements(request: Request, principal: str = Depends(require_principal)):
    return {"engagements": request.app.state.pentagi.list_engagements()}


@router.post("/engagements/{eid}/approve")
def approve(eid: str, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.pentagi.approve(eid, principal)
    except PolicyError as e:
        raise _err(e)


@router.post("/engagements/{eid}/approval-request")
def approval_request(eid: str, request: Request, principal: str = Depends(require_principal)):
    eng = request.app.state.pentagi.get_engagement(eid)
    if not eng:
        raise HTTPException(404, "engagement not found")
    scope = {"targets": _targets(eng)}
    return request.app.state.policy.request_approval(principal, CAP_START, {"target": _targets(eng)[0]}, scope=scope, ttl_seconds=600)


@router.post("/engagements/{eid}/start")
def start(eid: str, body: PentagiStart, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.pentagi.start(eid, body.approval_id, principal)
    except PolicyError as e:
        raise _err(e)


@router.post("/engagements/{eid}/stop")
def stop(eid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.pentagi.set_state(eid, "stopped", principal)


def _targets(eng) -> list[str]:
    import json
    return json.loads(eng["scope"] or "{}").get("targets", [])
