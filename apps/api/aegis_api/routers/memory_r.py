from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, Request
from aegis_contracts import MemoryCapture, MemoryReview
from ..deps import require_principal

router = APIRouter(prefix="/memory", tags=["memory"])

@router.post("")
def capture(body: MemoryCapture, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.memory.capture(body.kind, body.content, body.provenance, body.trust.value, principal, body.retention)

@router.get("")
def search(request: Request, q: str = "", include_candidates: bool = False, limit: int = 50, principal: str = Depends(require_principal)):
    return {"memories": request.app.state.memory.search(q, include_candidates, limit)}

@router.get("/context")
def context(request: Request, q: str, principal: str = Depends(require_principal)):
    return request.app.state.memory.context_compile(q)

@router.get("/export")
def export(request: Request, principal: str = Depends(require_principal)):
    return request.app.state.memory.export()

@router.post("/{mid}/review")
def review(mid: str, body: MemoryReview, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.memory.review(mid, body.decision, principal, body.corrected_content)
    except (KeyError, ValueError) as e:
        raise HTTPException(400, str(e))

@router.post("/{keep}/resolve-conflict/{superseded}")
def resolve(keep: str, superseded: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.memory.resolve_conflict(keep, superseded, principal)

@router.delete("/{mid}")
def delete(mid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.memory.delete(mid, principal)
