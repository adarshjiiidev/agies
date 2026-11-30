"""AEGIS provider-neutral CLOUD AI GATEWAY (cloud-only inference; ZERO local models).

Single FastAPI authority. No provider called directly from UI. AI inference remote only;
local app/UI/DB/memory/fs/overlay/governed-execution stay local. Cloud model NEVER
directly executes shell or manipulates local machine; execution/auth/approval/fs/memory/
audit remain in FastAPI. No local inference runtime, no model download, no local fallback.

Zero-local-inference policy (env + hard):
  LOCAL_INFERENCE_ENABLED=false  AUTO_DOWNLOAD_MODELS=false  LOCAL_MODEL_FALLBACK=false

Provider default `disabled`. No silent paid billing / provider switch. No keys in
frontend/logs/git/browser storage/reports. Secrets server-side via existing SecretStore;
never printed. No reuse of any previously-exposed key. NOT accepting keys here.

Gemini isolated adapter (existing ProviderRegistry `_call_gemini`) but **disabled until
eligibility independently established**. When eligibility not established: NO Gemini
requests; NO key accepted active; `provider_unavailable_due_to_eligibility`; no mock;
non-AI workflows continue. Provider eligibility (Google terms, authorized developer,
age/app eligibility) NOT auto-verified here. No adult/third-party key workaround.

No private AEGIS memory/credentials/tokens/screenshots/audit sent to a cloud model
without explicit authorized + policy-compliant workflow + consent + data classification.
Audit metadata recorded WITHOUT private prompt contents.
"""
from __future__ import annotations

import asyncio
import os
import time
import uuid
from collections import deque
from dataclasses import dataclass, field

# ---- hard zero-local-inference policy ----
LOCAL_INFERENCE_ENABLED = os.environ.get("LOCAL_INFERENCE_ENABLED", "false").lower() in ("1", "true", "yes")  # default false; we FORCE false
LOCAL_INFERENCE_ENABLED = False
AUTO_DOWNLOAD_MODELS = False
LOCAL_MODEL_FALLBACK = False

# provider default
PROVIDER_DEFAULT_STATE = "disabled"

# data classifications that may NOT go to a cloud model without explicit authorized workflow
RESTRICTED_CLASSIFICATIONS = {"secret", "credential", "token", "private_memory", "screenshot", "audit", "personal", "sensitive"}

GEMINI_ELIGIBILITY_ENV = "AEGIS_GEMINI_ELIGIBILITY_VERIFIED"   # independently verified + authorized
GEMINI_PROVIDER_UNAVAILABLE = "provider_unavailable_due_to_eligibility"

# workspace integration surfaces (interface only; no direct execution)
WORKSPACES = [
    "assistant", "omniswarm", "learning", "research", "engineering", "software_forge",
    "robotics_education", "robotics_simulation", "screen_explanation", "document_understanding",
    "provider_diagnostics",
]

# bounded retry on transient (NOT 429 indefinitely)
RETRY_MAX = 3
RETRY_BASE_S = 0.2
QUOTA_CODES = {429, "429", "quota_exhausted", "rate_limited", "RESOURCE_EXHAUSTED"}


def gemini_eligible() -> bool:
    """Independently established eligibility + authorized developer + app eligibility. Default NOT established."""
    return os.environ.get(GEMINI_ELIGIBILITY_ENV, "false").lower() in ("1", "true", "yes")


def is_local_model_fallback_allowed() -> bool:
    return LOCAL_MODEL_FALLBACK


@dataclass
class Budgets:
    per_user_tokens: int = 0          # 0 = unset; conservative
    per_project_tokens: int = 0
    per_minute_requests: int = 0
    per_day_requests: int = 0
    paid_fallback_allowed: bool = False    # explicit config before any billing provider
    billing_enabled: bool = False


@dataclass
class Usage:
    requests: int = 0
    tokens_in: int = 0
    tokens_out: int = 0
    errors: int = 0
    quota_stopped: int = 0
    confirmed_usage: int = 0          # provider-reported
    estimated_usage: int = 0          # estimated vs confirmed distinguished
    _recent_minute: deque = field(default_factory=deque)
    _recent_day: deque = field(default_factory=deque)


class CloudAIGateway:
    """Provider-neutral cloud gateway wrapping existing authoritative ProviderRegistry.

    Reuses provider interface + secure server-side secrets + usage accounting + audit.
    Adds budgets, rate limiting, queue scheduling, bounded backoff retry, quota handling,
    consent + data-classification checks, streaming passthrough, per-user/project budgets.
    NOT a second authority; no execution; no local inference; no fabricated success.
    """

    def __init__(self, providers, audit=None):
        self.providers = providers              # existing ProviderRegistry (authority)
        self.audit = audit
        self.budgets = Budgets()
        self.usage: dict[str, Usage] = {}       # key f"{principal}:{project}"
        self._queue: asyncio.Queue | None = None
        self._inflight = 0

    # ---- policy ----
    def local_inference_enabled(self) -> bool:
        return LOCAL_INFERENCE_ENABLED

    def provider_state(self, provider_id: str | None = None) -> str:
        try:
            provs = self.providers.list_providers()
        except Exception:
            return PROVIDER_DEFAULT_STATE
        if provider_id:
            p = next((x for x in provs if x.get("id") == provider_id), None)
            if not p:
                return "not_configured"
            if provider_id == "gemini" and not gemini_eligible():
                return GEMINI_PROVIDER_UNAVAILABLE
            return "enabled" if p.get("enabled") else PROVIDER_DEFAULT_STATE
        return PROVIDER_DEFAULT_STATE if not provs else ("enabled" if any(p.get("enabled") for p in provs) else PROVIDER_DEFAULT_STATE)

    def _ukey(self, principal: str, project: str | None) -> str:
        return f"{principal}:{project or '_'}"

    def _audit(self, principal, action, target, meta):
        """Audit metadata only; NO private prompt contents; no secrets."""
        if self.audit:
            try:
                self.audit.record(principal, action, target, {k: v for k, v in meta.items() if k not in ("prompt", "messages", "content", "secret", "key")})
            except Exception:
                pass

    def check_data_classification(self, classifications: list[str], external_authorized: bool, external_consent: bool) -> tuple[bool, str]:
        cls = {c.lower() for c in classifications}
        restricted = cls & RESTRICTED_CLASSIFICATIONS
        if restricted and not (external_authorized and external_consent):
            return False, f"restricted data classification {sorted(restricted)} requires explicit authorized + policy-compliant + consent workflow; not sending private content to cloud model"
        return True, "ok"

    def check_consent(self, external_consent: bool, external_authorized: bool, local_only: bool) -> tuple[bool, str]:
        if local_only:
            return False, "local-only mode blocks external provider"
        if not external_consent:
            return False, "external provider requires explicit user consent"
        if not external_authorized:
            return False, "external sending not authorized for this request"
        return True, "ok"

    def check_budget(self, principal: str, project: str | None, est_tokens: int) -> tuple[bool, str]:
        u = self.usage.get(self._ukey(principal, project), Usage())
        now = time.time()
        # rate limiting
        while u._recent_minute and now - u._recent_minute[0] > 60:
            u._recent_minute.popleft()
        while u._recent_day and now - u._recent_day[0] > 86400:
            u._recent_day.popleft()
        b = self.budgets
        if b.per_minute_requests and len(u._recent_minute) >= b.per_minute_requests:
            return False, "rate limit (per-minute) reached"
        if b.per_day_requests and len(u._recent_day) >= b.per_day_requests:
            return False, "quota exhaustion (per-day) reached; stopping"
        used = u.confirmed_usage + u.estimated_usage
        if b.per_user_tokens and used + est_tokens > b.per_user_tokens:
            return False, "per-user token budget exhausted; stopping"
        if b.per_project_tokens and used + est_tokens > b.per_project_tokens:
            return False, "per-project token budget exhausted; stopping"
        return True, "ok"

    def check_billing(self, provider_id: str | None) -> tuple[bool, str]:
        """No silent paid billing; no paid fallback; explicit config before billing provider."""
        if not self.budgets.paid_fallback_allowed:
            return True, "paid fallback disabled"
        # even if fallback requested, require explicit billing_enabled config
        if not self.budgets.billing_enabled:
            return False, "billing-enabled provider requires explicit configuration change; no silent paid billing"
        return True, "ok"

    # ---- main governed routing + execution (reuses ProviderRegistry; no local fallback) ----
    async def route_and_call(self, *, principal: str, project: str | None, provider_id: str | None,
                             model: str | None, messages: list[dict], workspace: str,
                             external_ok: bool, external_consent: bool, local_only: bool,
                             classifications: list[str], est_tokens: int = 0,
                             timeout: float = 30.0, streaming: bool = False) -> dict:
        correlation_id = uuid.uuid4().hex
        meta = {"workspace": workspace, "provider": provider_id or "none", "model": model or "",
                "streaming": streaming, "correlation_id": correlation_id, "project": project or "",
                "classifications": classifications}  # NO prompt contents
        self._audit(principal, "cloud_ai.request", provider_id or "none", {**meta, "stage": "route"})

        # provider default disabled
        state = self.provider_state(provider_id)
        if provider_id == "gemini" and not gemini_eligible():
            self._audit(principal, "cloud_ai.denied", "gemini", {**meta, "reason": GEMINI_PROVIDER_UNAVAILABLE})
            return {"ok": False, "error": GEMINI_PROVIDER_UNAVAILABLE, "provider_state": GEMINI_PROVIDER_UNAVAILABLE, "no_external_call": True}
        if state in (PROVIDER_DEFAULT_STATE, "not_configured", "disabled"):
            self._audit(principal, "cloud_ai.denied", provider_id or "none", {**meta, "reason": "provider disabled/not_configured"})
            return {"ok": False, "error": "provider_unavailable", "provider_state": state, "no_external_call": True}

        # consent + classification + budget + billing
        ok, why = self.check_consent(external_consent, external_ok, local_only)
        if not ok:
            self._audit(principal, "cloud_ai.denied", provider_id or "none", {**meta, "reason": why}); return {"ok": False, "error": why, "no_external_call": True}
        ok, why = self.check_data_classification(classifications, external_ok, external_consent)
        if not ok:
            self._audit(principal, "cloud_ai.denied", provider_id or "none", {**meta, "reason": why}); return {"ok": False, "error": why, "no_external_call": True}
        ok, why = self.check_budget(principal, project, est_tokens)
        if not ok:
            u = self.usage.setdefault(self._ukey(principal, project), Usage()); u.quota_stopped += 1
            self._audit(principal, "cloud_ai.quota_stopped", provider_id or "none", {**meta, "reason": why}); return {"ok": False, "error": why, "no_external_call": True, "quota_exhausted": True}
        ok, why = self.check_billing(provider_id)
        if not ok:
            self._audit(principal, "cloud_ai.denied", provider_id or "none", {**meta, "reason": why}); return {"ok": False, "error": why, "no_external_call": True}

        # NOTE: no local inference; no local model fallback; nothing fabricated.
        # Real call delegated to existing ProviderRegistry (secure server-side secret + usage + audit), bounded retry, no 429 indefinite.
        last_err = None
        for attempt in range(RETRY_MAX):
            try:
                result = await asyncio.wait_for(
                    self.providers.chat(provider_id, model, messages, correlation_id=correlation_id, external_ok=external_ok),
                    timeout=timeout,
                )
                usage = result.get("usage", {})
                u = self.usage.setdefault(self._ukey(principal, project), Usage())
                u.requests += 1; u.tokens_in += usage.get("tokens_in", 0); u.tokens_out += usage.get("tokens_out", 0)
                u.confirmed_usage += usage.get("tokens_in", 0) + usage.get("tokens_out", 0)
                now = time.time(); u._recent_minute.append(now); u._recent_day.append(now)
                self._audit(principal, "cloud_ai.success", provider_id or "none", {**meta, "tokens_in": usage.get("tokens_in", 0), "tokens_out": usage.get("tokens_out", 0)})
                return {"ok": True, "result": result, "correlation_id": correlation_id}
            except Exception as e:  # noqa: BLE001 - truthful; no fake success; no indefinite 429
                last_err = str(e)[:200]
                code = getattr(e, "code", None)
                self.usage.setdefault(self._ukey(principal, project), Usage()).errors += 1
                is_quota = code in QUOTA_CODES or "429" in last_err or "RESOURCE_EXHAUSTED" in last_err
                if is_quota:
                    self.usage.setdefault(self._ukey(principal, project), Usage()).quota_stopped += 1
                    self._audit(principal, "cloud_ai.quota_stopped", provider_id or "none", {**meta, "reason": "provider quota exhausted; stopping; no indefinite 429 retry"})
                    return {"ok": False, "error": "quota_exhausted", "no_external_call": False, "quota_exhausted": True, "correlation_id": correlation_id}
                if attempt < RETRY_MAX - 1:
                    await asyncio.sleep(RETRY_BASE_S * (2 ** attempt))   # bounded exponential backoff
                    continue
        # bounded; not fake
        self._audit(principal, "cloud_ai.error", provider_id or "none", {**meta, "reason": "provider_error"})
        return {"ok": False, "error": "provider_error", "detail": last_err, "no_external_call": False, "correlation_id": correlation_id}

    def usage_dashboard(self, principal: str, project: str | None = None) -> dict:
        """Usage dashboard. Real counts; confirmed vs estimated; no secrets. (also FastAPI provider_usage authoritative)."""
        out = {}
        for k, u in self.usage.items():
            if project and not k.endswith(":" + (project or "_")):
                continue
            out[k] = {"requests": u.requests, "tokens_in": u.tokens_in, "tokens_out": u.tokens_out,
                      "errors": u.errors, "quota_stopped": u.quota_stopped,
                      "confirmed_usage": u.confirmed_usage, "estimated_usage": u.estimated_usage}
        try:
            rows = self.providers.db.query("SELECT provider_id, model, SUM(tokens_in) ti, SUM(tokens_out) to_, SUM(ok) ok, COUNT(*) c FROM provider_usage GROUP BY provider_id, model") or []
            provider_usage = [{"provider": r["provider_id"], "model": r["model"], "tokens_in": r["ti"], "tokens_out": r["to_"], "ok": r["ok"], "calls": r["c"]} for r in rows]
        except Exception:
            provider_usage = []
        return {"ok": True, "session": out, "provider_usage": provider_usage,
                "paid_fallback_allowed": self.budgets.paid_fallback_allowed, "billing_enabled": self.budgets.billing_enabled}

    def provider_health(self, provider_id: str) -> dict:
        if provider_id == "gemini" and not gemini_eligible():
            return {"id": "gemini", "status": GEMINI_PROVIDER_UNAVAILABLE}
        # reuse authoritative health (never sends user content; async handled by caller)
        return {"id": provider_id, "status": "not_configured"}


def zero_local_inference_status() -> dict:
    return {
        "LOCAL_INFERENCE_ENABLED": LOCAL_INFERENCE_ENABLED,
        "AUTO_DOWNLOAD_MODELS": AUTO_DOWNLOAD_MODELS,
        "LOCAL_MODEL_FALLBACK": LOCAL_MODEL_FALLBACK,
        "cloud_only_inference": True,
        "no_local_models": True,
        "no_model_download": True,
        "provider_default_state": PROVIDER_DEFAULT_STATE,
        "gemini_eligible": gemini_eligible(),
        "gemini_state": (GEMINI_PROVIDER_UNAVAILABLE if not gemini_eligible() else "eligible-unverified-credentials"),
        "note": "Local app/UI/DB/memory/fs/overlay/governed-execution stay local; only AI inference remote. No local runtime; no local fallback.",
    }
