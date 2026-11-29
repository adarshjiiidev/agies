from __future__ import annotations

import asyncio
import json
import shutil
from pathlib import Path

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse

from ..deps import require_principal

router = APIRouter(tags=["system"])

VERSION = "1.0.0"


@router.get("/health")
def health():
    return {"ok": True, "status": "healthy", "version": VERSION, "views": [
        {"id": "panel", "path": "/showcase/panel/index.html"},
        {"id": "onboarding", "path": "/showcase/onboarding/index.html"},
        {"id": "desktop", "path": "/showcase/desktop.html"},
        {"id": "slides", "path": "/slides/index.html"},
    ]}


@router.get("/version")
def version():
    return {"name": "AEGIS", "version": VERSION, "api": "v1", "ui": "jarvis-derived"}


def _component(name, status, detail=""):
    return {"name": name, "status": status, "detail": detail}


@router.get("/doctor")
def doctor(request: Request, principal: str = Depends(require_principal)):
    """Reliable diagnostics. Distinguishes healthy/degraded/unconfigured/unavailable. Never fakes success."""
    app = request.app
    comps = []
    # database
    try:
        app.state.db.query_one("SELECT 1 AS ok")
        comps.append(_component("database", "healthy", "sqlite reachable"))
    except Exception as e:  # noqa: BLE001
        comps.append(_component("database", "unavailable", str(e)[:200]))
    # audit integrity
    audit_ok = app.state.audit.verify()["ok"]
    comps.append(_component("audit_chain", "healthy" if audit_ok else "degraded", "hash chain verified" if audit_ok else "CHAIN BROKEN"))
    # providers
    provs = app.state.providers.list_providers()
    comps.append(_component("providers", "healthy" if any(p["enabled"] for p in provs) else "unconfigured",
                            f"{sum(1 for p in provs if p['enabled'])} enabled; local_only={app.state.providers.local_only()}"))
    # pentagi
    ph = app.state.pentagi.health()
    comps.append(_component("pentagi", ph["status"], ph["detail"]))
    # docker (we never require it)
    comps.append(_component("docker", "unavailable" if shutil.which("docker") is None else "degraded", "optional; PentAGI not started; no host socket exposed"))
    # ryoku
    comps.append(_component("ryoku", "healthy" if shutil.which("ryoku") else "unavailable", "native integration" if shutil.which("ryoku") else "ryoku CLI not found"))
    overall = "healthy" if all(c["status"] == "healthy" for c in comps) else "degraded"
    return {"status": overall, "components": comps, "local_only": app.state.providers.local_only()}


@router.get("/audit")
def audit_tail(request: Request, limit: int = 100, principal: str = Depends(require_principal)):
    return {"entries": request.app.state.audit.tail(limit), "verify": request.app.state.audit.verify()}


@router.get("/events")
def events_recent(request: Request, limit: int = 100, principal: str = Depends(require_principal)):
    return {"events": request.app.state.events.recent(limit)}


@router.get("/events/stream")
async def events_stream(request: Request, principal: str = Depends(require_principal)):
    bus = request.app.state.events
    q = bus.subscribe()

    async def gen():
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    msg = await asyncio.wait_for(q.get(), timeout=15.0)
                    yield f"event: {msg['type']}\ndata: {json.dumps(msg)}\n\n"
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            bus.unsubscribe(q)

    return StreamingResponse(gen(), media_type="text/event-stream")


@router.get("/system/resources")
def resources(principal: str = Depends(require_principal)):
    import os
    disk = shutil.disk_usage(Path.home())
    return {
        "cpu_count": os.cpu_count(),
        "disk_total": disk.total, "disk_free": disk.free,
        "low_resource_mode": True, "background_workers": "visible + cancellable", "auto_reindex": False,
    }
