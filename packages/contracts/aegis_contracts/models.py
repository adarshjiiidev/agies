"""Shared, validated AEGIS API contracts (pydantic v2). Single source for backend + SDK + UI."""
from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, Field

API_VERSION = "v1"


class Principal(BaseModel):
    id: str
    kind: str = "user"
    display_name: str = ""


class CapabilityKind(str, Enum):
    read = "read"
    mutate = "mutate"
    execute = "execute"


class Capability(BaseModel):
    id: str
    name: str
    kind: CapabilityKind
    description: str = ""
    requires_approval: bool = True
    enabled: bool = True


class ApprovalStatus(str, Enum):
    pending = "pending"
    granted = "granted"
    denied = "denied"
    used = "used"
    expired = "expired"
    revoked = "revoked"


class ApprovalRequest(BaseModel):
    capability_id: str
    args: dict = Field(default_factory=dict)
    scope: dict = Field(default_factory=dict)
    ttl_seconds: int = 600
    single_use: bool = True


class ApprovalDecision(BaseModel):
    granted: bool


class ExecuteRequest(BaseModel):
    capability_id: str
    args: dict = Field(default_factory=dict)
    approval_id: str | None = None


class MemoryKind(str, Enum):
    fact = "fact"
    preference = "preference"
    commitment = "commitment"
    observation = "observation"
    summary = "summary"


class MemoryTrust(str, Enum):
    trusted_user = "trusted_user"
    untrusted_external = "untrusted_external"
    system = "system"


class MemoryCapture(BaseModel):
    kind: str = "fact"
    content: str
    provenance: dict = Field(default_factory=dict)
    trust: MemoryTrust = MemoryTrust.untrusted_external
    retention: str = "until_deleted"


class MemoryReview(BaseModel):
    decision: str  # approve | reject | correct
    corrected_content: str | None = None


class ProviderKind(str, Enum):
    local = "local"
    remote = "remote"
    gateway = "gateway"


class ProviderUpsert(BaseModel):
    kind: ProviderKind = ProviderKind.local
    label: str
    base_url: str = ""
    enabled: bool = False
    local_only_safe: bool = False
    external_consent: bool = False
    secret_ref: str = ""
    models: list = Field(default_factory=list)


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    session_id: str | None = None
    provider_id: str | None = None
    model: str | None = None
    message: str
    external_ok: bool = False


class TaskCreate(BaseModel):
    title: str
    plan: dict = Field(default_factory=dict)


class PentagiEngagementCreate(BaseModel):
    name: str
    scope: dict  # {"named_scope":..., "targets":[...]}
    authorization_basis: str
    budgets: dict | None = None
    expires_at: str | None = None


class PentagiStart(BaseModel):
    approval_id: str


class FsRead(BaseModel):
    root: str
    path: str


class FsWrite(BaseModel):
    root: str
    path: str
    content: str
    approval_id: str


class HealthStatus(str, Enum):
    healthy = "healthy"
    degraded = "degraded"
    unconfigured = "unconfigured"
    unavailable = "unavailable"
    blocked = "blocked"


class ComponentHealth(BaseModel):
    name: str
    status: HealthStatus
    detail: str = ""
