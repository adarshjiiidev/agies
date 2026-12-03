"""AEGIS central API. FastAPI. Loopback by default. One authority.

Serves the complete vendored Jarvis UI (apps/desktop/ui) + AEGIS API contracts.
"""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .audit import AuditLog
from .auth import Auth
from .db import Database
from .events import EventBus, TaskStore
from .memory import MemoryStore
from .pentagi import PentagiAdapter
from .policy import Policy
from .projects import ProjectIndexer
from .orchestrator import AgentRegistry, MasterOrchestrator
from .agent_defs import WORKFORCE
from .simulation import SimulationBoundary
from .learning import LearningStore
from .providers import ProviderRegistry
from .secrets import SecretStore

ROOT = Path(__file__).resolve().parents[3]
DESKTOP_UI = ROOT / "apps" / "desktop" / "ui"

# safe defaults: no external calls, no broad fs
BUILTIN_CAPABILITIES = [
    ("fs.read", "Read file in registered root", "read", False),
    ("fs.write", "Write file in writable registered root", "mutate", True),
    ("memory.capture", "Capture memory candidate", "mutate", True),
    ("memory.approve", "Approve/correct memory", "mutate", True),
    ("memory.delete", "Delete memory", "mutate", True),
    ("task.create", "Create task", "mutate", False),
    ("task.cancel", "Cancel task", "mutate", False),
    ("provider.configure", "Configure provider", "mutate", True),
    ("provider.external_consent", "Consent to external provider", "mutate", True),
]


def create_app() -> FastAPI:
    DATA_DIR = Path(os.environ.get("AEGIS_DATA_DIR", ROOT / ".aegis"))
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    db = Database(DATA_DIR / "aegis.db")
    db.migrate()
    audit = AuditLog(db)
    policy = Policy(db, audit)
    events = EventBus(db)
    tasks = TaskStore(db, events)
    memory = MemoryStore(db, audit)
    secrets = SecretStore(DATA_DIR / "secrets")
    providers = ProviderRegistry(db, audit, secrets)
    auth = Auth(db)
    pentagi = PentagiAdapter(db, audit, policy, secrets)
    projects = ProjectIndexer(db, audit)
    learning = LearningStore(db, audit)
    agent_registry = AgentRegistry(db, audit)
    orchestrator = MasterOrchestrator(db, audit, agent_registry, policy=policy, low_resource=True)
    for _a in WORKFORCE():
        agent_registry.register(_a)
    simulation = SimulationBoundary(db, audit)

    for cap_id, name, kind, req in BUILTIN_CAPABILITIES:
        policy.register_capability(cap_id, name, kind, requires_approval=req)

    admin_token = auth.ensure_admin(DATA_DIR / "secrets" / "admin.token")
    # local-only default + safe bind
    if db.get_config("privacy.local_only") is None:
        db.set_config("privacy.local_only", "1")

    # restart-safe recovery
    tasks.recover_on_startup()
    audit.record("aegis-core", "system.startup", "", {"version": "1.0.0"})
    events.emit("system.startup", {"version": "1.0.0"}, actor="aegis-core")

    app = FastAPI(title="AEGIS", version="1.0.0", description="Unified local-first personal AI operating platform")
    app.state.db = db
    app.state.audit = audit
    app.state.policy = policy
    app.state.events = events
    app.state.tasks = tasks
    app.state.memory = memory
    app.state.secrets = secrets
    app.state.providers = providers
    app.state.auth = auth
    app.state.pentagi = pentagi
    app.state.projects = projects
    app.state.learning = learning
    app.state.orchestrator = orchestrator
    app.state.simulation = simulation
    app.state.admin_token = admin_token

    # registered read/write roots: workspace + a dedicated data root, never broad fs
    from .filesafe import Root, SafeFS
    app.state.fs = SafeFS([
        Root("workspace", ROOT, writable=False),
        Root("aegis-data", DATA_DIR, writable=True),
    ])

    from .routers import agents_r, auth_router, chat, hermes_r, learning_r, memory_r, pentagi_r, projects_r, providers_r, system, tasks_r, tools
    app.include_router(auth_router.router, prefix="/api/v1")
    app.include_router(system.router, prefix="/api/v1")
    app.include_router(tools.router, prefix="/api/v1")
    app.include_router(memory_r.router, prefix="/api/v1")
    app.include_router(providers_r.router, prefix="/api/v1")
    app.include_router(chat.router, prefix="/api/v1")
    app.include_router(hermes_r.router, prefix="/api/v1")
    app.include_router(tasks_r.router, prefix="/api/v1")
    app.include_router(pentagi_r.router, prefix="/api/v1")
    app.include_router(projects_r.router, prefix="/api/v1")
    app.include_router(learning_r.router, prefix="/api/v1")
    app.include_router(agents_r.router, prefix="/api/v1")
    app.include_router(agents_r.sim_router, prefix="/api/v1")

    # Runtime config injected at serve time (no secrets, no hardcoded localhost in bundles)
    @app.get("/aegis-runtime.js")
    def aegis_runtime(request: Request):
        base = str(request.base_url).rstrip("/")
        js = f"window.AEGIS = window.AEGIS || {{}}; window.AEGIS.apiBase = {base!r}; window.AEGIS.apiVersion='v1'; window.AEGIS.product='AEGIS';"
        return JSONResponse(content=js, media_type="application/javascript")

    if DESKTOP_UI.exists():
        app.mount("/", StaticFiles(directory=DESKTOP_UI, html=True), name="desktop")
    return app


app = create_app()


def run() -> None:  # `aegis` entrypoint / uvicorn
    import uvicorn
    host = os.environ.get("AEGIS_HOST", "127.0.0.1")  # loopback default
    port = int(os.environ.get("AEGIS_PORT", "8765"))
    uvicorn.run("aegis_api.main:app", host=host, port=port, reload=False)
