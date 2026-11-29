from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from ..deps import require_principal

router = APIRouter(prefix="/learning", tags=["learning"])

class Propose(BaseModel):
    category: str
    content: str
    source: str = ""
    provenance: dict = {}
    trust: str = "trusted_user"
    related: list = []

class Review(BaseModel):
    decision: str
    corrected_content: str | None = None
    evidence: dict = {}

class Exclusions(BaseModel):
    exclusions: list = []

class Preference(BaseModel):
    key: str
    value: str
    source: str = ""

@router.get("")
def overview(request: Request, principal: str = Depends(require_principal)):
    L = request.app.state.learning
    return {"paused": L.paused(), "enabled": L.enabled(), "exclusions": L.exclusions(),
            "candidates": L.list(), "preferences": L.preferences(), "quality": L.quality(),
            "note": "learning never alters auth/policy/security/trusted instructions/source; no model training on personal data by default"}

@router.post("/candidates")
def propose(body: Propose, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.learning.propose(body.category, body.content, body.source or principal, body.provenance, body.trust, principal, body.related)
    except ValueError as e:
        raise HTTPException(400, str(e))

@router.get("/candidates")
def list_candidates(state: str | None = None, category: str | None = None, request: Request = None, principal: str = Depends(require_principal)):  # noqa
    return {"candidates": request.app.state.learning.list(state, category)}

@router.post("/candidates/{cid}/review")
def review(cid: str, body: Review, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.learning.review(cid, body.decision, principal, body.corrected_content, body.evidence)
    except (KeyError, ValueError) as e:
        raise HTTPException(400, str(e))

@router.post("/candidates/{cid}/rollback")
def rollback(cid: str, request: Request, principal: str = Depends(require_principal)):
    try:
        return request.app.state.learning.revert_version(cid, principal)
    except (KeyError, ValueError) as e:
        raise HTTPException(400, str(e))

@router.delete("/candidates/{cid}")
def delete(cid: str, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.learning.delete(cid, principal)

@router.post("/preferences")
def set_pref(body: Preference, request: Request, principal: str = Depends(require_principal)):
    request.app.state.learning.set_preference(body.key, body.value, body.source or principal, principal)
    return {"ok": True}

@router.delete("/preferences/{key}")
def del_pref(key: str, request: Request, principal: str = Depends(require_principal)):
    request.app.state.learning.delete_preference(key, principal); return {"ok": True}

@router.post("/paused")
def set_paused(paused: bool, request: Request, principal: str = Depends(require_principal)):
    request.app.state.learning.set_paused(paused, principal); return {"paused": paused}

@router.post("/exclusions")
def set_exclusions(body: Exclusions, request: Request, principal: str = Depends(require_principal)):
    request.app.state.learning.set_exclusions(body.exclusions, principal); return {"exclusions": body.exclusions}

@router.get("/export")
def export(request: Request, principal: str = Depends(require_principal)):
    return request.app.state.learning.export()
