from __future__ import annotations
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from aegis_contracts import ProviderUpsert
from ..deps import require_principal

router = APIRouter(prefix="/providers", tags=["providers"])

class SecretBody(BaseModel):
    value: str

@router.get("")
def list_providers(request: Request, principal: str = Depends(require_principal)):
    return {"providers": request.app.state.providers.list_providers(), "local_only": request.app.state.providers.local_only()}

@router.put("/{provider_id}")
def upsert(provider_id: str, body: ProviderUpsert, request: Request, principal: str = Depends(require_principal)):
    return request.app.state.providers.upsert_provider(provider_id, body.kind.value, body.label, body.base_url, body.enabled, body.local_only_safe, body.external_consent, body.secret_ref, body.models, principal)

@router.post("/{provider_id}/secret")
def set_secret(provider_id: str, body: SecretBody, request: Request, principal: str = Depends(require_principal)):
    """Store provider secret server-side in protected storage. Secret in JSON BODY (not URL/query). Never returned. Never logged."""
    ref = f"provider.{provider_id}"
    request.app.state.secrets.set(ref, body.value)
    request.app.state.db.execute("UPDATE providers SET secret_ref=? WHERE id=?", (ref, provider_id))
    request.app.state.audit.record(principal, "provider.secret_set", provider_id, {})  # value never logged
    return {"ok": True, "secret_ref": ref}

@router.post("/local-only")
def set_local_only(value: bool, request: Request, principal: str = Depends(require_principal)):
    request.app.state.providers.set_local_only(value, principal)
    return {"local_only": request.app.state.providers.local_only()}

@router.get("/{provider_id}/health")
async def health(provider_id: str, request: Request, principal: str = Depends(require_principal)):
    return await request.app.state.providers.health_check(provider_id)

@router.get("/{provider_id}/models")
async def models(provider_id: str, request: Request, principal: str = Depends(require_principal)):
    try:
        return await request.app.state.providers.discover_models(provider_id)
    except Exception as e:  # noqa: BLE001
        raise HTTPException(502, f"model discovery failed: {e}")
