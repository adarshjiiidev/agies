"""AEGIS-2.4.0-ryoku-rc1 incoming-app adapter (Target B integration).

SINGLE-AUTHORITY RULE
---------------------
The pre-existing governed FastAPI backend (`aegis_api`) remains the ONE
authoritative API, identity, memory, permission, approval and audit owner.
This module does NOT create a second authority. It only:

  * exposes a minimal, read-only `/api/aegis/*` adapter for the incoming
    AEGIS-2.4.0-rc1 React workspaces, mapping onto the existing FastAPI
    authority, and
  * serves the built incoming React app (static files) under `/aegis-rc1`,
  * DENIES all unsafe (state-changing) `/api/aegis/*` routes by default.

No new route bypasses authorization. Every adapter route requires the existing
`require_principal` authentication (Bearer admin token or HttpOnly session +
CSRF for mutations; there are no mutations here). No secrets are ever returned.
No incoming execution/agent routes are exposed. Authoritative operations must
go through the existing `/api/v1/*` routes with their policy + approval checks.

It does not modify, wrap, reset or shadow `apps/api/aegis_api` source; it
imports the existing `app` and adds routes additively, inserted before the
root static mount so `/api/aegis/*` is not shadowed.
"""
from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from starlette.staticfiles import StaticFiles

# Existing authority app (unmodified source tree).
from aegis_api.main import app  # noqa: E402
from aegis_api.deps import require_principal  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
INCOMING_APP_DIST = ROOT / "apps" / "aegis-2.4.0-rc1" / "dist"
RELEASE = "AEGIS-2.4.0-ryoku-rc1"
PLATFORM_VERSION = "2.4.0-ryoku-rc1"

AUTHORITATIVE_BACKEND = "fastapi:///api/v1 (this same process; single authority)"


def _provider_configured(request: Request) -> bool:
    """Boolean only; never returns provider credentials. No external provider => False."""
    try:
        provs = request.app.state.providers.list_providers()
    except Exception:
        return False
    # external consent + key presence is enforced server-side; report only a boolean
    for p in provs or []:
        if isinstance(p, dict) and (p.get("configured") or p.get("hasKey") or p.get("has_key")):
            return True
    return False

router = APIRouter(tags=["aegis-rc1-adapter"])

UNSAFE_DENY_BODY = {
    "ok": False,
    "error": (
        "Unsafe route denied by default. This incoming route is not integrated with the "
        "authoritative FastAPI permission/approval/audit model. Use the single AEGIS "
        "authority /api/v1 routes. No duplicate execution, memory, or authentication owner."
    ),
    "errorCode": "UNSAFE_ROUTE_DENIED",
    "authority": AUTHORITATIVE_BACKEND,
}


@router.get("/health")
def rc1_health(request: Request, principal: str = Depends(require_principal)):
    """Safe read-only liveness for the incoming workspaces. Requires authentication."""
    return {
        "ok": True,
        "status": "HEALTHY",
        "release": RELEASE,
        "platformVersion": PLATFORM_VERSION,
        "authority": "fastapi",
        "singleAuthority": True,
        "authoritativeBackend": AUTHORITATIVE_BACKEND,
        "protectedLegacyPort": 8765,
        "servicePort": 8770,
        "principal": principal,
    }


@router.get("/version")
def rc1_version(principal: str = Depends(require_principal)):
    return {
        "ok": True,
        "release": RELEASE,
        "platformVersion": PLATFORM_VERSION,
        "authority": "fastapi",
        "singleAuthority": True,
    }


@router.get("/state")
def rc1_state(request: Request, principal: str = Depends(require_principal)):
    """Minimal safe snapshot for incoming workspaces. No secrets, no private data.

    The incoming frontend keeps its own client-side domain-engine state; this
    endpoint only confirms the authoritative backend + safe read-only facts.
    """
    db = request.app.state.db
    # safe counts only; no memory/secret contents
    try:
        n_mem = db.query_one("SELECT COUNT(*) AS c FROM memories")["c"]
    except Exception:
        n_mem = None
    try:
        n_audit = db.query_one("SELECT COUNT(*) AS c FROM audit_log")["c"]
    except Exception:
        n_audit = None
    return {
        "ok": True,
        "state": {
            "platformVersion": PLATFORM_VERSION,
            "release": RELEASE,
            "authority": "fastapi",
            "singleAuthority": True,
            # NOT a second memory store; counts only.
            "memoryCandidateCount": n_mem,
            "auditEventCount": n_audit,
            "simulatedOnlyNotPhysical": True,
            "autoTradingAllowed": False,
            "protectedLegacyPort": 8765,
        },
        # never expose provider keys; report only whether any external provider is configured
        "geminiConfigured": _provider_configured(request),
        "authority": "fastapi",
        "singleAuthority": True,
    }


@router.api_route(
    "/{path:path}",
    methods=["POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    include_in_schema=True,
)
def rc1_unsafe_denied(path: str, principal: str = Depends(require_principal)):
    """Deny unsafe incoming routes by default until integrated with the permission model."""
    return JSONResponse(status_code=403, content={**UNSAFE_DENY_BODY, "path": f"/api/aegis/{path}"})


@router.get("/{path:path}")
def rc1_unimplemented_read(path: str, principal: str = Depends(require_principal)):
    """Unknown/unintegrated read routes are denied by default (not silently passed through)."""
    return JSONResponse(
        status_code=404,
        content={
            "ok": False,
            "error": "incoming route not integrated with authoritative backend; use /api/v1",
            "errorCode": "NOT_INTEGRATED",
            "path": f"/api/aegis/{path}",
            "authority": AUTHORITATIVE_BACKEND,
        },
    )


# Register adapter routes BEFORE the root static mount so /api/aegis/* is not shadowed.
_before = len(app.router.routes)
app.include_router(router, prefix="/api/aegis")
_added = app.router.routes[_before:]
app.router.routes[:] = _added + app.router.routes[:_before]

# Serve the built incoming React app under /aegis-rc1 (not at /, not touching apps/desktop/ui).
if INCOMING_APP_DIST.exists():
    app.router.routes.insert(
        0,
        # Starlette Mount
        __import__("starlette.routing", fromlist=["Mount"]).Mount(
            "/aegis-rc1",
            app=StaticFiles(directory=str(INCOMING_APP_DIST), html=True),
            name="aegis-rc1",
        ),
    )
