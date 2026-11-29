from __future__ import annotations
from fastapi import APIRouter, Depends, Request
from aegis_contracts import TaskCreate
from ..deps import require_principal

router = APIRouter(prefix="/tasks", tags=["tasks"])

@router.post("")
def create(body: TaskCreate, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.tasks.create(principal, body.title, body.plan)

@router.get("")
def list_tasks(request: Request, principal: str = Depends(require_principal)):
    return {"tasks": request.app.state.tasks.list(principal)}

@router.get("/{tid}")
def get(tid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.tasks.get(tid) or {}

@router.post("/{tid}/cancel")
def cancel(tid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.tasks.cancel(tid, principal)
