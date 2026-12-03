from __future__ import annotations

import json
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from ..deps import require_principal
from ..hermes_bridge import HermesBridge

router = APIRouter(prefix="/hermes", tags=["hermes"])


class RunCreateBody(BaseModel):
    message: str = Field(min_length=1, max_length=32_000)
    aegis_session_id: str | None = None
    project_id: str = ""
    model: str | None = None
    idempotency_key: str | None = None


class ApprovalBody(BaseModel):
    approval_id: str = Field(min_length=1, max_length=128)
    decision: str = Field(pattern="^(approve|deny)$")


def _bridge(request: Request) -> HermesBridge:
    b = getattr(request.app.state, "hermes_bridge", None)
    if b is None:
        b = HermesBridge(request.app.state.db, request.app.state.audit)
        request.app.state.hermes_bridge = b
    return b


@router.get("/capabilities")
async def hermes_capabilities(request: Request, principal: str = Depends(require_principal)):
    return await _bridge(request).capabilities(principal)


@router.get("/sessions")
def hermes_sessions(request: Request, principal: str = Depends(require_principal)):
    return {"sessions": _bridge(request).list_sessions(principal)}


@router.post("/runs")
async def hermes_submit_run(body: RunCreateBody, request: Request, principal: str = Depends(require_principal)):
    res = await _bridge(request).submit_run(
        principal=principal,
        message=body.message,
        aegis_session_id=body.aegis_session_id,
        project_id=body.project_id,
        model=body.model,
        idempotency_key=body.idempotency_key,
    )
    if not res.get("ok"):
        raise HTTPException(502, res)
    return res


@router.get("/runs/{run_id}")
async def hermes_get_run(run_id: str, request: Request, principal: str = Depends(require_principal)):
    res = await _bridge(request).get_run(principal, run_id)
    if res is None:
        raise HTTPException(404, "run_not_found")
    return res


@router.get("/runs/{run_id}/events")
async def hermes_stream_run(run_id: str, request: Request, principal: str = Depends(require_principal)):
    bridge = _bridge(request)

    async def gen():
        async for ev in bridge.stream_events(principal, run_id):
            yield f"event: {ev['event']}\ndata: {json.dumps(ev['data'])}\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream")


@router.post("/runs/{run_id}/stop")
async def hermes_stop_run(run_id: str, request: Request, principal: str = Depends(require_principal)):
    res = await _bridge(request).stop_run(principal, run_id)
    if not res.get("ok"):
        raise HTTPException(404 if res.get("error") == "run_not_found" else 502, res)
    return res


@router.post("/runs/{run_id}/approval")
async def hermes_resolve_approval(run_id: str, body: ApprovalBody, request: Request, principal: str = Depends(require_principal)):
    return await _bridge(request).resolve_approval(principal, run_id, body.approval_id, body.decision)
