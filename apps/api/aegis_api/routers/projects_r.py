from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from ..deps import require_principal

router = APIRouter(prefix="/projects", tags=["projects"])

class ProjectCreate(BaseModel):
    name: str
    root: str
    ignore: list = []

@router.post("")
def register(body: ProjectCreate, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.projects.register(body.name, body.root, principal, body.ignore)
    except ValueError as e:
        raise HTTPException(400, str(e))

@router.get("")
def list_projects(request: Request, principal: str = Depends(require_principal)):
    return {"projects": request.app.state.projects.list()}

@router.post("/{pid}/index")
def index(pid: str, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.projects.index(pid)
    except KeyError as e:
        raise HTTPException(404, str(e))

@router.get("/{pid}/status")
def status(pid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.projects.status(pid)

@router.get("/{pid}/tree")
def tree(pid: str, request: Request, principal: str = Depends(require_principal)):
    return {"files": request.app.state.projects.file_tree(pid)}

@router.get("/{pid}/search")
def search(pid: str, q: str, request: Request, principal: str = Depends(require_principal)):
    return {"files": request.app.state.projects.search_files(pid, q), "symbols": request.app.state.projects.search_symbols(pid, q)}

@router.get("/{pid}/graph")
def graph(pid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.projects.graph(pid)

@router.get("/{pid}/context")
def context(pid: str, q: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.projects.context_preview(pid, q)

@router.delete("/{pid}")
def remove(pid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.projects.remove(pid, principal)
