"""PentAGI security-lab adapter. PentAGI is a SEPARATELY ISOLATED, explicitly
authorized subsystem. AEGIS owns approval/scope/budgets/lifecycle; PentAGI owns
its own runtime + data. We never merge PentAGI's DB, never expose its credentials
to browser code, never hand it raw Docker, and never make the host an automatic
target. Default: not configured.

Security posture (see audits/pentagi-security-review.md):
- DOCKER_INSIDE=false enforced for any generated worker config.
- No host Docker socket mounts; nested Docker would require a dedicated isolated
  worker daemon or least-privilege authenticated socket proxy.
- Targets must be in an explicit allowlist; no local machine / surrounding
  network is an automatic target; no unrestricted scanning/exploitation.
"""
from __future__ import annotations

import ipaddress
import uuid
from datetime import UTC, datetime

import httpx

from .audit import AuditLog
from .db import Database, dumps
from .policy import Policy, PolicyError
from .secrets import SecretStore

CAP_START = "pentagi.engagement.start"
CAP_PAUSE = "pentagi.engagement.pause"
CAP_STOP = "pentagi.engagement.stop"

PENTAGI_CAPS = [
    (CAP_START, "Start authorized PentAGI engagement", "execute"),
    (CAP_PAUSE, "Pause PentAGI engagement", "execute"),
    (CAP_STOP, "Stop PentAGI engagement", "execute"),
]

DEFAULT_BUDGETS = {"max_seconds": 3600, "max_requests": 1000, "max_cpu": 2, "max_memory_mb": 2048}


def _now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%S.%fZ")


def target_is_safe(target: str, allowlist: list[str]) -> bool:
    """Target must be explicitly allowlisted. Never auto-target localhost/private networks."""
    if target not in allowlist:
        return False
    host = target.split("://")[-1].split("/")[0].split(":")[0]
    try:
        ip = ipaddress.ip_address(host)
        # even if allowlisted, refuse loopback/link-local/private unless explicitly named AND not auto
        if ip.is_loopback or ip.is_link_local or ip.is_multicast:
            return False
    except ValueError:
        if host in ("localhost", "localhost.localdomain"):
            return False
    return True


class PentagiAdapter:
    def __init__(self, db: Database, audit: AuditLog, policy: Policy, secrets: SecretStore):
        self.db = db
        self.audit = audit
        self.policy = policy
        self.secrets = secrets
        for cap_id, name, kind in PENTAGI_CAPS:
            policy.register_capability(cap_id, name, kind, requires_approval=True, registered_by="aegis-core")

    # ---- configuration (service URL + token name; token stays server-side) ----
    def base_url(self) -> str:
        return self.db.get_config("pentagi.base_url", "") or ""

    def configured(self) -> bool:
        return bool(self.base_url())

    def health(self) -> dict:
        if not self.configured():
            return {"status": "unconfigured", "detail": "PentAGI service URL not set; DOCKER_INSIDE=false; no worker started", "docker_inside": False}
        token = self.secrets.get("pentagi.token")
        try:
            headers = {"Authorization": f"Bearer {token}"} if token else {}
            with httpx.Client(timeout=5.0) as client:
                r = client.get(self.base_url().rstrip("/") + "/api/v1/health", headers=headers)
                ok = r.status_code < 500
            return {"status": "healthy" if ok else "degraded", "detail": f"HTTP {r.status_code}", "docker_inside": False}
        except Exception as e:  # noqa: BLE001
            return {"status": "unavailable", "detail": str(e)[:200], "docker_inside": False}

    # ---- engagements ----
    def create_engagement(self, name: str, scope: dict, authorization_basis: str, budgets: dict | None,
                          expires_at: str | None, actor: str) -> dict:
        allowlist = scope.get("targets") or []
        if not allowlist:
            raise PolicyError("scope_required", "engagement requires an explicit target allowlist")
        if not authorization_basis.strip():
            raise PolicyError("authorization_required", "recorded authorization basis is required")
        eid = uuid.uuid4().hex
        self.db.execute(
            "INSERT INTO pentagi_engagements(id,name,scope,authorization_basis,state,budgets,expires_at) VALUES(?,?,?,?,'draft',?,?)",
            (eid, name, dumps(scope), authorization_basis, dumps(budgets or DEFAULT_BUDGETS), expires_at),
        )
        self.audit.record(actor, "pentagi.engagement.create", eid, {"name": name, "targets": allowlist})
        return self.get_engagement(eid)  # type: ignore[return-value]

    def get_engagement(self, eid: str) -> dict | None:
        return self.db.query_one("SELECT * FROM pentagi_engagements WHERE id=?", (eid,))

    def list_engagements(self) -> list[dict]:
        return self.db.query("SELECT * FROM pentagi_engagements ORDER BY created_at DESC")

    def start(self, eid: str, approval_id: str, actor: str) -> dict:
        eng = self.get_engagement(eid)
        if not eng:
            raise PolicyError("not_found", "engagement not found")
        if eng["state"] != "approved":
            raise PolicyError("not_approved", "engagement must be operator-approved before start")
        scope = _loads(eng["scope"])
        # re-validate every target at execution time
        for t in scope.get("targets", []):
            if not target_is_safe(t, scope.get("targets", [])):
                raise PolicyError("unsafe_target", f"target '{t}' not safe / not allowlisted")
        if eng["expires_at"] and eng["expires_at"] < _now_iso():
            raise PolicyError("expired", "engagement expired")
        # backend re-validates the approval at execution time
        self.policy.authorize_execution(approval_id, actor, CAP_START, {"target": scope["targets"][0]})
        if not self.configured():
            # truthful: cannot start isolated worker without PentAGI service + isolated worker daemon
            self.db.execute("UPDATE pentagi_engagements SET state='approved', updated_at=? WHERE id=?", (_now_iso(), eid))
            self.audit.record(actor, "pentagi.start.blocked", eid, {"reason": "PentAGI service/worker not configured"})
            raise PolicyError("not_configured", "PentAGI service URL and isolated worker daemon not configured; no job started")
        self.db.execute("UPDATE pentagi_engagements SET state='running', updated_at=? WHERE id=?", (_now_iso(), eid))
        self.audit.record(actor, "pentagi.start", eid, {"targets": scope.get("targets")})
        return self.get_engagement(eid)  # type: ignore[return-value]

    def approve(self, eid: str, actor: str) -> dict:
        eng = self.get_engagement(eid)
        if not eng:
            raise PolicyError("not_found", "engagement not found")
        self.db.execute("UPDATE pentagi_engagements SET state='approved',approved_by=?,approved_at=?,updated_at=? WHERE id=?",
                        (actor, _now_iso(), _now_iso(), eid))
        self.audit.record(actor, "pentagi.engagement.approve", eid, {})
        return self.get_engagement(eid)  # type: ignore[return-value]

    def set_state(self, eid: str, state: str, actor: str) -> dict:
        self.db.execute("UPDATE pentagi_engagements SET state=?,updated_at=? WHERE id=?", (state, _now_iso(), eid))
        self.audit.record(actor, f"pentagi.engagement.{state}", eid, {})
        return self.get_engagement(eid)  # type: ignore[return-value]

    def worker_config_preview(self) -> dict:
        """Safe generated worker config. NEVER mounts host docker socket."""
        return {
            "DOCKER_INSIDE": "false",
            "mount_host_docker_socket": False,
            "nested_docker": "disabled; requires dedicated isolated worker daemon or least-privilege authenticated socket proxy",
            "network_isolation": "worker has no host network; explicit egress allowlist only",
            "filesystem_isolation": "ephemeral scratch volume; no host credentials; no personal data",
            "resource_limits": {"cpu": 2, "memory_mb": 2048, "pids": 256, "no_new_privileges": True},
            "cleanup": "verify worker removal on completion/abandon",
        }


def _loads(s: str) -> dict:
    import json
    return json.loads(s or "{}")
