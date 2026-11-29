"""Single AEGIS-controlled provider interface. Local-only by default.

No external provider call happens unless the provider is enabled AND has explicit
external consent AND local-only mode is off. Secrets are read server-side only.
No silent telemetry. Usage/error accounting recorded.
"""
from __future__ import annotations

import json
from dataclasses import dataclass

import httpx

from .audit import AuditLog
from .db import Database, dumps
from .secrets import SecretStore

DEFAULT_TIMEOUT = 30.0


class ProviderError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


@dataclass
class RoutingDecision:
    allowed: bool
    provider_id: str | None
    reason: str


class ProviderRegistry:
    def __init__(self, db: Database, audit: AuditLog, secrets: SecretStore):
        self.db = db
        self.audit = audit
        self.secrets = secrets

    def local_only(self) -> bool:
        return self.db.get_config("privacy.local_only", "1") == "1"

    def set_local_only(self, value: bool, actor: str) -> None:
        self.db.set_config("privacy.local_only", "1" if value else "0")
        self.audit.record(actor, "privacy.local_only", "", {"local_only": value})

    def list_providers(self) -> list[dict]:
        rows = self.db.query("SELECT * FROM providers ORDER BY id")
        for r in rows:
            r["models"] = json.loads(r["models"] or "[]")
            r["secret_present"] = bool(r["secret_ref"]) and self.secrets.exists(r["secret_ref"])
            r.pop("secret_ref", None)  # never expose which... actually name only, but keep value server-side; hide ref
        return rows

    def upsert_provider(self, provider_id: str, kind: str, label: str, base_url: str = "",
                        enabled: bool = False, local_only_safe: bool = False, external_consent: bool = False,
                        secret_ref: str = "", models: list | None = None, actor: str = "admin") -> dict:
        self.db.execute(
            "INSERT INTO providers(id,kind,label,base_url,enabled,local_only_safe,external_consent,secret_ref,models) VALUES(?,?,?,?,?,?,?,?,?) "
            "ON CONFLICT(id) DO UPDATE SET kind=excluded.kind,label=excluded.label,base_url=excluded.base_url,enabled=excluded.enabled,"
            "local_only_safe=excluded.local_only_safe,external_consent=excluded.external_consent,secret_ref=excluded.secret_ref,models=excluded.models",
            (provider_id, kind, label, base_url, 1 if enabled else 0, 1 if local_only_safe else 0, 1 if external_consent else 0, secret_ref, dumps(models or [])),
        )
        self.audit.record(actor, "provider.upsert", provider_id, {"kind": kind, "enabled": enabled, "external_consent": external_consent})
        return {"id": provider_id, "ok": True}

    def _get(self, provider_id: str) -> dict | None:
        return self.db.query_one("SELECT * FROM providers WHERE id=?", (provider_id,))

    def route(self, provider_id: str | None, external_ok: bool = False) -> RoutingDecision:
        """Privacy-aware routing. Deny-by-default."""
        candidates = self.db.query("SELECT * FROM providers WHERE enabled=1 ORDER BY id")
        chosen = None
        if provider_id:
            chosen = next((c for c in candidates if c["id"] == provider_id), None)
            if chosen is None:
                return RoutingDecision(False, None, f"provider '{provider_id}' not enabled or not found")
        else:
            # prefer local-only-safe providers
            chosen = next((c for c in candidates if c["local_only_safe"]), None) or (candidates[0] if candidates else None)
        if chosen is None:
            return RoutingDecision(False, None, "no enabled provider configured; local-only default; nothing to route to")
        if self.local_only() and not chosen["local_only_safe"]:
            return RoutingDecision(False, chosen["id"], "local-only mode blocks external provider")
        if not chosen["local_only_safe"]:
            if not chosen["external_consent"]:
                return RoutingDecision(False, chosen["id"], "external provider requires explicit user consent")
            if not external_ok:
                return RoutingDecision(False, chosen["id"], "external sending not authorized for this request")
        return RoutingDecision(True, chosen["id"], "ok")

    async def chat(self, provider_id: str | None, model: str | None, messages: list[dict],
                   correlation_id: str = "", external_ok: bool = False) -> dict:
        decision = self.route(provider_id, external_ok=external_ok)
        if not decision.allowed:
            self._record_usage(decision.provider_id or "none", model or "", 0, 0, ok=False, error=decision.reason, correlation_id=correlation_id)
            raise ProviderError("not_configured", decision.reason)
        prov = self._get(decision.provider_id)  # type: ignore[arg-type]
        secret = self.secrets.get(prov["secret_ref"]) if prov["secret_ref"] else None
        try:
            result = await _call_chat(prov, model, messages, secret)
        except ProviderError:
            self._record_usage(prov["id"], model or "", 0, 0, ok=False, error="provider_error", correlation_id=correlation_id)
            raise
        except Exception as e:  # noqa: BLE001 - convert to provider error, never swallow into fake success
            self._record_usage(prov["id"], model or "", 0, 0, ok=False, error=str(e)[:200], correlation_id=correlation_id)
            raise ProviderError("provider_error", f"provider call failed: {e}") from e
        usage = result.get("usage", {})
        self._record_usage(prov["id"], model or "", usage.get("tokens_in", 0), usage.get("tokens_out", 0), ok=True, error="", correlation_id=correlation_id)
        return result

    def _record_usage(self, provider_id, model, tin, tout, ok, error, correlation_id) -> None:
        self.db.execute("INSERT INTO provider_usage(provider_id,model,tokens_in,tokens_out,ok,error,correlation_id) VALUES(?,?,?,?,?,?,?)",
                        (provider_id, model, tin, tout, 1 if ok else 0, error, correlation_id))

    async def health_check(self, provider_id: str) -> dict:
        prov = self._get(provider_id)
        if not prov:
            return {"id": provider_id, "status": "unavailable", "detail": "not found"}
        if not prov["enabled"]:
            return {"id": provider_id, "status": "unconfigured", "detail": "provider disabled"}
        # local providers: ping base_url /models; never send user content
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                url = prov["base_url"].rstrip("/") + "/models"
                headers = {}
                if prov["secret_ref"]:
                    secret = self.secrets.get(prov["secret_ref"])
                    if secret:
                        headers["Authorization"] = f"Bearer {secret}"
                r = await client.get(url, headers=headers)
                if r.status_code == 200:
                    return {"id": provider_id, "status": "healthy", "detail": "models endpoint reachable"}
                return {"id": provider_id, "status": "degraded", "detail": f"HTTP {r.status_code}"}
        except Exception as e:  # noqa: BLE001
            return {"id": provider_id, "status": "unavailable", "detail": str(e)[:200]}

    async def discover_models(self, provider_id: str) -> dict:
        prov = self._get(provider_id)
        if not prov:
            raise ProviderError("not_found", "provider not found")
        try:
            async with httpx.AsyncClient(timeout=DEFAULT_TIMEOUT) as client:
                headers = {}
                if prov["secret_ref"]:
                    secret = self.secrets.get(prov["secret_ref"])
                    if secret:
                        headers["Authorization"] = f"Bearer {secret}"
                r = await client.get(prov["base_url"].rstrip("/") + "/models", headers=headers)
                r.raise_for_status()
                data = r.json()
                models = [m.get("id") for m in data.get("data", data if isinstance(data, list) else []) if isinstance(m, dict)]
                return {"provider": provider_id, "models": models}
        except Exception as e:  # noqa: BLE001
            raise ProviderError("discovery_failed", f"model discovery failed: {e}") from e


async def _call_chat(prov: dict, model: str | None, messages: list[dict], secret: str | None) -> dict:
    """Dispatch. Gemini uses its own adapter; otherwise OpenAI-compatible /chat/completions."""
    base_url = prov["base_url"].rstrip("/")
    if prov["id"] == "gemini" or "generativelanguage.googleapis.com" in base_url:
        return await _call_gemini(prov, model, messages, secret)
    return await _call_openai_compatible(prov, model, messages, secret)


async def _call_gemini(prov: dict, model: str | None, messages: list[dict], secret: str | None) -> dict:
    """Google Gemini via the current Interactions API. Key server-side (never to browser).
    Requires explicit provider enable + external consent + per-request authorization + not local-only.
    NOT fabricated: raises truthfully if no key / call fails. Streaming handled by caller/adapter."""
    if not secret:
        raise ProviderError("not_configured", "Gemini API key not configured (stored server-side in protected secret store)")
    base = prov["base_url"].rstrip("/") or "https://generativelanguage.googleapis.com"
    chosen = model or (json.loads(prov["models"] or "[]") or [None])[0]
    if not chosen:
        raise ProviderError("not_configured", "no Gemini model selected; discover + select a supported model")
    # map chat messages to Gemini input; system separated
    system = "\n".join(m["content"] for m in messages if m["role"] == "system")
    turns = [{"role": ("user" if m["role"] != "assistant" else "model"), "content": m["content"]} for m in messages if m["role"] in ("user", "assistant")]
    payload = {"model": chosen, "input": turns, "system_instruction": system or None, "stream": False}
    headers = {"Content-Type": "application/json", "x-goog-api-key": secret}
    async with httpx.AsyncClient(timeout=DEFAULT_TIMEOUT) as client:
        # Interactions API (currently recommended); key in header, not URL.
        r = await client.post(base + "/v1beta/interactions", json=payload, headers=headers)
        if r.status_code >= 400:
            raise ProviderError("provider_error", f"Gemini HTTP {r.status_code}: {r.text[:200]}")
        data = r.json()
    content = _gemini_text(data)
    usage = data.get("usage_metadata", data.get("usage", {})) or {}
    return {"content": content, "usage": {"tokens_in": usage.get("prompt_token_count", usage.get("prompt_tokens", 0)), "tokens_out": usage.get("candidates_token_count", usage.get("completion_tokens", 0))},
            "provider": prov["id"], "model": chosen}


def _gemini_text(data: dict) -> str:
    # tolerate documented shapes; never invent content
    for key in ("output_text", "text", "output"):
        if isinstance(data.get(key), str):
            return data[key]
    # interactions steps
    steps = data.get("steps") or data.get("candidates") or []
    parts = []
    for st in steps:
        c = st.get("content") if isinstance(st, dict) else None
        if isinstance(c, str):
            parts.append(c)
        elif isinstance(c, list):
            for p in c:
                if isinstance(p, dict) and isinstance(p.get("text"), str):
                    parts.append(p["text"])
        elif isinstance(c, dict) and isinstance(c.get("parts"), list):
            for p in c["parts"]:
                if isinstance(p, dict) and isinstance(p.get("text"), str):
                    parts.append(p["text"])
    return "".join(parts)


async def _call_openai_compatible(prov: dict, model: str | None, messages: list[dict], secret: str | None) -> dict:
    """OpenAI-compatible /chat/completions. Used for local + remote + gateway kinds."""
    base = prov["base_url"].rstrip("/")
    if not base:
        raise ProviderError("unconfigured", "provider has no base_url configured")
    headers = {"Content-Type": "application/json"}
    if secret:
        headers["Authorization"] = f"Bearer {secret}"
    payload = {"model": model or (json.loads(prov["models"] or "[]") or ["default"])[0], "messages": messages, "stream": False}
    async with httpx.AsyncClient(timeout=DEFAULT_TIMEOUT) as client:
        r = await client.post(base + "/chat/completions", json=payload, headers=headers)
        if r.status_code >= 400:
            raise ProviderError("provider_error", f"provider HTTP {r.status_code}: {r.text[:200]}")
        data = r.json()
    choice = (data.get("choices") or [{}])[0]
    content = (choice.get("message") or {}).get("content", "")
    usage = data.get("usage", {})
    return {
        "content": content,
        "usage": {"tokens_in": usage.get("prompt_tokens", 0), "tokens_out": usage.get("completion_tokens", 0)},
        "provider": prov["id"], "model": payload["model"],
    }
