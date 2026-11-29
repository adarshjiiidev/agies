from __future__ import annotations

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel

from ..deps import SESSION_COOKIE, require_principal

router = APIRouter(tags=["auth"])


class Login(BaseModel):
    token: str


@router.post("/auth/login")
def login(body: Login, request: Request, response: Response):
    principal = request.app.state.auth.verify_bearer(body.token)
    if not principal:
        from fastapi import HTTPException
        raise HTTPException(401, "invalid token")
    session = request.app.state.auth.create_session(principal)
    response.set_cookie(SESSION_COOKIE, session["session_id"], httponly=True, samesite="strict", secure=False, path="/")
    request.app.state.audit.record(principal, "auth.login", "", {})
    return {"ok": True, "csrf_token": session["csrf_token"], "principal": principal, "expires_at": session["expires_at"]}


@router.post("/auth/logout")
def logout(request: Request, response: Response, principal: str = Depends(require_principal)):
    sid = request.cookies.get(SESSION_COOKIE)
    if sid:
        request.app.state.auth.revoke_session(sid)
    response.delete_cookie(SESSION_COOKIE, path="/")
    request.app.state.audit.record(principal, "auth.logout", "", {})
    return {"ok": True}


@router.get("/auth/me")
def me(principal: str = Depends(require_principal)):
    return {"principal": principal}
