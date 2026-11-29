"""Capability registry + approvals + governed execution + safe filesystem."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel

from aegis_contracts import ApprovalDecision, ApprovalRequest, ExecuteRequest

from ..deps import require_principal
from ..filesafe import FsError
from ..policy import PolicyError

router = APIRouter(tags=["tools"])


def _err(e: PolicyError):
    return HTTPException(status_code=403, detail={"code": e.code, "message": e.message})


@router.get("/capabilities")
def capabilities(request: Request, principal: str = Depends(require_principal)):
    return {"capabilities": request.app.state.policy.list_capabilities()}


@router.post("/approvals/request")
def request_approval(body: ApprovalRequest, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.policy.request_approval(principal, body.capability_id, body.args, body.scope, body.ttl_seconds, body.single_use)
    except PolicyError as e:
        raise _err(e)


@router.post("/approvals/{approval_id}/decide")
def decide_approval(approval_id: str, body: ApprovalDecision, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.policy.decide_approval(approval_id, principal, body.granted)
    except PolicyError as e:
        raise _err(e)


@router.get("/approvals")
def list_approvals(request: Request, principal: str = Depends(require_principal)):
    return {"approvals": request.app.state.db.query("SELECT * FROM approvals WHERE principal_id=? ORDER BY created_at DESC", (principal,))}


class FsReadBody(BaseModel):
    root: str
    path: str


class FsWriteBody(BaseModel):
    root: str
    path: str
    content: str
    approval_id: str


@router.get("/fs/roots")
def fs_roots(request: Request, principal: str = Depends(require_principal)):
    return {"roots": request.app.state.fs.list_roots()}


@router.post("/fs/read")
def fs_read(body: FsReadBody, request: Request, principal: str = Depends(require_principal)):
    try:
        return {"content": request.app.state.fs.read_text(body.root, body.path)}
    except FsError as e:
        raise HTTPException(403, str(e))


@router.post("/fs/list")
def fs_list(body: FsReadBody, request: Request, principal: str = Depends(require_principal)):
    try:
        return {"entries": request.app.state.fs.list_dir(body.root, body.path)}
    except FsError as e:
        raise HTTPException(403, str(e))


@router.post("/fs/write")
def fs_write(body: FsWriteBody, request: Request, principal: str = Depends(require_principal)):
    """Mutating FS. Backend re-validates approval scope at execution time."""
    try:
        request.app.state.policy.authorize_execution(body.approval_id, principal, "fs.write", {"path": body.path})
        n = request.app.state.fs.write_text(body.root, body.path, body.content)
        request.app.state.audit.record(principal, "fs.write", body.path, {"bytes": n, "root": body.root})
        # independent verification
        readback = request.app.state.fs.read_text(body.root, body.path)
        verified = readback == body.content
        if not verified:
            raise HTTPException(500, "independent verification failed after write")
        return {"ok": True, "bytes": n, "verified": verified}
    except PolicyError as e:
        raise _err(e)
    except FsError as e:
        raise HTTPException(403, str(e))


@router.post("/execute")
def execute(body: ExecuteRequest, request: Request, principal: str = Depends(require_principal)):
    """Generic governed execution entry. Only registered capabilities; deny-by-default."""
    try:
        request.app.state.policy.authorize_execution(body.approval_id, principal, body.capability_id, body.args)
    except PolicyError as e:
        raise _err(e)
    request.app.state.audit.record(principal, "execution.run", body.capability_id, {"args": body.args})
    request.app.state.events.emit("execution.run", {"capability": body.capability_id}, actor=principal)
    return {"ok": True, "capability": body.capability_id}
