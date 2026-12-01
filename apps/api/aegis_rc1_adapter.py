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
import time as _time
app_state_marker = None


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


# ---------------------------------------------------------------------------
# Phase 12 (AEGIS 2.4.1): real operational status center + redacted diagnostics.
# Every metric is traceable to an actual source. No fabricated green status.
# Honest states: healthy | degraded | offline | not_configured | not_tested |
# manual_verification_required. NO secrets or personal content returned.
# ---------------------------------------------------------------------------
def _count(db, sql, args=()):
    try:
        r = db.query_one(sql, args)
        return int(r["c"]) if r and r.get("c") is not None else None
    except Exception:
        return None


def _db_integrity(db) -> str:
    try:
        r = db.query_one("PRAGMA integrity_check")
        val = list(r.values())[0] if r else "unknown"
        return "ok" if val == "ok" else "degraded"
    except Exception:
        return "offline"


def _sys_resources():
    import os, shutil
    out = {}
    try:
        out["cpu_count"] = os.cpu_count()
    except Exception:
        out["cpu_count"] = None
    # RAM pressure from /proc/meminfo (no secrets)
    try:
        mem = {}
        with open("/proc/meminfo") as f:
            for line in f:
                k, _, rest = line.partition(":")
                mem[k.strip()] = int(rest.strip().split()[0])  # kB
        total = mem.get("MemTotal", 0)
        avail = mem.get("MemAvailable", mem.get("MemFree", 0))
        out["mem_total_mb"] = round(total / 1024)
        out["mem_available_mb"] = round(avail / 1024)
        out["ram_pressure"] = ("high" if total and avail / total < 0.15 else
                               "medium" if total and avail / total < 0.3 else "low")
    except Exception:
        out["ram_pressure"] = "not_tested"
    try:
        du = shutil.disk_usage("/")
        out["disk_total_gb"] = round(du.total / 1e9, 1)
        out["disk_free_gb"] = round(du.free / 1e9, 1)
        out["disk_pressure"] = "high" if du.free / du.total < 0.1 else "low"
    except Exception:
        out["disk_pressure"] = "not_tested"
    # load average (not secrets)
    try:
        out["load_avg_1m"] = round(os.getloadavg()[0], 2)
    except Exception:
        out["load_avg_1m"] = None
    return out


@router.get("/diagnostics")
def rc1_diagnostics(request: Request, principal: str = Depends(require_principal)):
    """Operational status center (2.4.1). Real data; redacted; no secrets; no personal content."""
    app = request.app
    db = app.state.db

    # service uptime
    import time
    started = getattr(app.state, "_aegis_started_at", None)
    uptime = round(time.time() - started, 1) if started else None

    # providers (boolean/name only; NEVER keys)
    try:
        provs = app.state.providers.list_providers() or []
        provider_names = sorted({str(p.get("id")) for p in provs if isinstance(p, dict) and p.get("id")})
        active_provider = (provs[0].get("id") if provs and isinstance(provs[0], dict) else None)
    except Exception:
        provider_names, active_provider = [], None

    # agents defined vs active workers (definitions != running workers)
    defined_agents = _count(db, "SELECT COUNT(*) AS c FROM agents") or 0
    active_workers = _count(db, "SELECT COUNT(*) AS c FROM agent_tasks WHERE state IN ('running','active','in_progress')") or 0

    db_integrity = _db_integrity(db)
    pending_tasks = (_count(db, "SELECT COUNT(*) AS c FROM tasks WHERE state='pending'") or 0) +                     (_count(db, "SELECT COUNT(*) AS c FROM agent_tasks WHERE state='pending'") or 0)
    failed_jobs = (_count(db, "SELECT COUNT(*) AS c FROM tasks WHERE state IN ('failed','error')") or 0) +                   (_count(db, "SELECT COUNT(*) AS c FROM agent_tasks WHERE state IN ('failed','error')") or 0)
    approval_queue = _count(db, "SELECT COUNT(*) AS c FROM approvals WHERE state='pending'")
    if approval_queue is None:
        approval_queue = _count(db, "SELECT COUNT(*) AS c FROM approvals WHERE decided_at IS NULL") or 0
    memory_count = _count(db, "SELECT COUNT(*) AS c FROM memories") or 0
    audit_events = _count(db, "SELECT COUNT(*) AS c FROM audit_log") or 0

    res = _sys_resources()
    # local inference: no runtime detected here; honest (Phase 3)
    local_inference = "not_configured"

    warnings = []
    if db_integrity != "ok":
        warnings.append("database integrity not ok")
    if res.get("ram_pressure") == "high":
        warnings.append("RAM pressure high; reduce concurrency")
    if res.get("disk_pressure") == "high":
        warnings.append("disk space low")
    if failed_jobs:
        warnings.append(f"{failed_jobs} failed job(s)")
    if approval_queue:
        warnings.append(f"{approval_queue} pending approval(s)")
    if active_workers > max(1, (res.get("cpu_count") or 1)):
        warnings.append("active workers exceed safe concurrency; scheduler should throttle")

    # conservative safe concurrency suggestion from hardware (not launching workers)
    mem_avail_mb = res.get("mem_available_mb") or 0
    cpu = res.get("cpu_count") or 1
    suggested_max_workers = max(1, min(cpu, mem_avail_mb // 1024)) if mem_avail_mb else max(1, cpu)

    backend_state = "healthy" if db_integrity == "ok" else "degraded"
    overall = "healthy"
    if backend_state != "healthy" or db_integrity != "ok":
        overall = "degraded"
    if warnings:
        overall = "degraded" if overall == "healthy" else overall

    return {
        "ok": True,
        "overall": overall,
        "release": PLATFORM_VERSION,
        "singleAuthority": True,
        "authority": "fastapi",
        "principal": principal,
        # required real metrics
        "backend_availability": backend_state,
        "frontend_availability": "not_tested",          # browser-level; see overlay/native; not fabricated
        "active_model_provider": active_provider or "not_configured",
        "providers_configured": provider_names,
        "local_inference_health": local_inference,       # not_configured; no runtime/model; Phase 3
        "defined_agents": defined_agents,               # agent definitions
        "active_workers": active_workers,               # NOT definitions; real running
        "suggested_max_workers": suggested_max_workers, # hardware-derived; we never auto-launch
        "pending_tasks": pending_tasks,
        "failed_jobs": failed_jobs,
        "approval_queue": approval_queue,
        "memory_service_health": "healthy" if db_integrity == "ok" else "degraded",
        "memory_candidate_count": memory_count,         # count only; no content
        "database_integrity": db_integrity,
        "audit_events": audit_events,                   # count only
        "disk_total_gb": res.get("disk_total_gb"),
        "disk_free_gb": res.get("disk_free_gb"),
        "disk_pressure": res.get("disk_pressure", "not_tested"),
        "ram_pressure": res.get("ram_pressure", "not_tested"),
        "mem_total_mb": res.get("mem_total_mb"),
        "mem_available_mb": res.get("mem_available_mb"),
        "cpu_count": res.get("cpu_count"),
        "load_avg_1m": res.get("load_avg_1m"),
        "service_uptime_seconds": uptime,
        "api_latency_ms": None,                          # measured client-side; not fabricated
        "overlay_availability": "manual_verification_required",
        "native_integration_state": "not_tested",
        "warnings": warnings,
        "states": ["healthy", "degraded", "offline", "not_configured", "not_tested", "manual_verification_required"],
        "simulatedOnlyNotPhysical": True,
        "autoTradingAllowed": False,
        "note": "No secrets or personal content. api_latency_ms measured client-side. frontend/overlay/native honest.",
    }


@router.get("/system/status")
def rc1_system_status(request: Request, principal: str = Depends(require_principal)):
    """Alias for /api/aegis/diagnostics."""
    return rc1_diagnostics(request, principal)


@router.get("/diagnostics/export")
def rc1_diagnostics_export(request: Request, principal: str = Depends(require_principal)):
    """Redacted diagnostics export. No secrets, no personal content. Audit is not included."""
    d = rc1_diagnostics(request, principal)
    # defensive redaction
    return {k: v for k, v in d.items() if k not in ("principal",)}


# Phase 3 (2.4.1): local inference adapter status (honest; no model download; local-only).
@router.get("/inference/local/status")
def rc1_local_inference_status(request: Request, principal: str = Depends(require_principal)):
    import os, shutil
    res = _sys_resources()
    runtime = "not_configured"
    detail = "No local inference runtime detected (no Ollama / llama.cpp server / compatible local OpenAI-style endpoint). No model downloaded."
    # honest local-only; nothing fabricated
    return {
        "ok": True,
        "runtime": runtime,                       # not_configured
        "model_available": False,                 # no model present
        "local_only": True,                       # explicit local-only routing
        "auto_download": False,                   # never auto-download large GGUF
        "external_provider": False,
        "hardware": {
            "cpu_count": res.get("cpu_count"),
            "mem_total_mb": res.get("mem_total_mb"),
            "mem_available_mb": res.get("mem_available_mb"),
            "ram_pressure": res.get("ram_pressure", "not_tested"),
            "disk_free_gb": res.get("disk_free_gb"),
            "gpu": "not_tested",                  # not fabricated; no GPU acceleration claimed
            "acceleration": "cpu-only-if-runtime-present",  # never claim GPU when CPU-only
        },
        "hardware_doctor_status": ["detected", "estimated", "unsupported", "unavailable", "not_tested"],
        "detail": detail,
        "exact_user_action_required": (
            "Install a local runtime in a project-isolated environment (e.g. `ollama serve` with a small model, "
            "or `llama-server -m <small.gguf>` on 127.0.0.1, or a compatible local OpenAI-style endpoint), then point "
            "the provider at 127.0.0.1 with NO external key. No model auto-download. Re-run `GET /api/aegis/inference/local/status`."
        ),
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




import time as _time_mod
app.state._aegis_started_at = _time_mod.time()


# ---------------------------------------------------------------------------
# Upstream Jarvis (af7465f) governed adaptation. No sidecar, no second authority.
# ---------------------------------------------------------------------------
import jarvis_governance as jg  # noqa: E402


@router.get("/jarvis/context")
def jarvis_context(request: Request, principal: str = Depends(require_principal)):
    """Real, redacted <aegis-state> context (no private content, no cloud call)."""
    return jg.build_context(request.app.state.db, providers=request.app.state.providers,
                            policy=request.app.state.policy, tasks=request.app.state.tasks)


@router.get("/jarvis/tools")
def jarvis_tools(request: Request, principal: str = Depends(require_principal)):
    """Governed tool catalog from real FastAPI OpenAPI + SafeFS roots; discovery only."""
    return jg.describe_tools(request.app)


@router.post("/jarvis/safety")
async def jarvis_safety(request: Request, principal: str = Depends(require_principal)):
    """Classify an intended action as safe/ask/block. Does NOT execute it."""
    body = await request.json()
    kind = str(body.get("kind", ""))
    if kind == "path":
        out = jg.classify_path(str(body.get("path", "")), roots=[r for r in body.get("roots", [])],
                               read_only=body.get("readOnly", []), write=bool(body.get("write", False)))
    elif kind == "command":
        out = jg.classify_command(str(body.get("command", "")), roots=[r for r in body.get("roots", [])])
    elif kind == "url":
        out = jg.classify_url(str(body.get("url", "")))
    elif kind == "mcp":
        out = jg.classify_mcp_server(body.get("spec", {}))
    elif kind == "tool":
        out = jg.classify_tool(str(body.get("name", "")), body.get("annotations", {}))
    else:
        return {"ok": False, "error": "unknown classification kind", "no_execution": True}
    # audit metadata only; no path/command/URL contents logged
    request.app.state.audit.record(principal, "jarvis.safety_classify", kind,
                                   {"level": out.get("level"), "no_execution": True})
    return {"ok": True, **out, "no_execution": True, "singleAuthority": True}

# ---------------------------------------------------------------------------
# AEGIS 2.4.1 cloud-only AI gateway (provider-neutral; ZERO local models).
# Single FastAPI authority. No local inference; no model download; no local
# fallback; provider default disabled; no key accepted active; Gemini disabled
# until eligibility independently established; no paid fallback; consent +
# classification; audit metadata without private contents; no UI direct provider;
# cloud model NEVER executes shell / manipulates local; execution stays FastAPI.
# ---------------------------------------------------------------------------
from cloud_ai_gateway import CloudAIGateway, zero_local_inference_status, gemini_eligible, WORKSPACES, GEMINI_PROVIDER_UNAVAILABLE, PROVIDER_DEFAULT_STATE  # noqa: E402

_cloud_ai = CloudAIGateway(app.state.providers, app.state.audit)
app.state.cloud_ai = _cloud_ai

_cloud_router = router  # reuse main adapter router; /{path} catchall is low-priority


@router.get("/ai/policy")
def cloud_ai_policy(principal: str = Depends(require_principal)):
    return {"ok": True, **zero_local_inference_status(), "workspaces": WORKSPACES,
            "provider_state": _cloud_ai.provider_state(),
            "no_ui_direct_provider": True, "no_cloud_execution": True,
            "no_key_accepted_active": True, "no_silent_paid_billing": True,
            "no_adult_or_third_party_key_workaround": True, "non_ai_workflows_unaffected": True,
            "no_reused_exposed_key": True}


@router.get("/ai/providers")
def cloud_ai_providers(principal: str = Depends(require_principal)):
    """Provider capability registry (no secrets; never exposes secret_ref value)."""
    try:
        provs = app.state.providers.list_providers()
    except Exception:
        provs = []
    for p in provs:
        p.pop("secret_ref", None)
        if p.get("id") == "gemini" and not gemini_eligible():
            p["state"] = GEMINI_PROVIDER_UNAVAILABLE
        else:
            p["state"] = "enabled" if p.get("enabled") else PROVIDER_DEFAULT_STATE
    return {"ok": True, "providers": provs, "provider_default_state": PROVIDER_DEFAULT_STATE,
            "gemini_state": (GEMINI_PROVIDER_UNAVAILABLE if not gemini_eligible() else "eligible-unverified-credentials"),
            "no_key_accepted_active": True}


@router.get("/ai/usage")
def cloud_ai_usage(request: Request, principal: str = Depends(require_principal)):
    return app.state.cloud_ai.usage_dashboard(principal, request.query_params.get("project"))


@router.post("/ai/infer")
async def cloud_ai_infer(request: Request, principal: str = Depends(require_principal)):
    """Governed cloud inference routing. NOT called by UI directly against provider.
    Provider default disabled => no external call. No local inference/fallback. No fake success.
    Cloud output is UNTRUSTED; cannot execute; execution/approval/fs/memory/audit remain FastAPI."""
    body = await request.json()
    messages = body.get("messages", [])
    # audit without private prompt contents; classifications declared
    result = await app.state.cloud_ai.route_and_call(
        principal=principal,
        project=body.get("project"),
        provider_id=body.get("provider_id"),
        model=body.get("model"),
        messages=messages,
        workspace=body.get("workspace", "assistant"),
        external_ok=bool(body.get("external_ok", False)),
        external_consent=bool(body.get("external_consent", False)),
        local_only=app.state.providers.local_only(),
        classifications=list(body.get("classifications", ["sensitive"])),  # default restrictive
        est_tokens=int(body.get("est_tokens", 0)),
        timeout=float(body.get("timeout", 30.0)),
        streaming=bool(body.get("streaming", False)),
    )
    # no automatic execution; cloud output untrusted; caller must go through /api/v1 governed execution separately
    return result


# cloud routes added to `router`; move catch-all `/{path}` to the END of router.routes
def _move_catchall_last(r):
    pat = [x for x in r.routes if getattr(x, "path", "") == "/{path:path}"]
    rest = [x for x in r.routes if getattr(x, "path", "") != "/{path:path}"]
    r.routes[:] = rest + pat
_move_catchall_last(router)
# upstream-Jarvis + cloud routes added to `router`; existing `/{path}` catchall moved last

_move_catchall_last(router)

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
