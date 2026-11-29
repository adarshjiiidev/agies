"""Authentication + CSRF dependencies. Deny-by-default."""
from __future__ import annotations

from fastapi import HTTPException, Request

PUBLIC_PATHS = {"/api/v1/health", "/api/v1/auth/login", "/api/v1/version", "/aegis-runtime.js"}
SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
SESSION_COOKIE = "aegis_session"
CSRF_HEADER = "x-csrf-token"

# registered capability per mutating route (deny-by-default is enforced in policy layer too)
def require_principal(request: Request) -> str:
    if request.url.path in PUBLIC_PATHS:
        return "anonymous"
    auth = request.app.state.auth
    # Bearer token (CLI/SDK)
    header = request.headers.get("authorization", "")
    if header.lower().startswith("bearer "):
        principal = auth.verify_bearer(header[7:].strip())
        if not principal:
            raise HTTPException(401, "invalid bearer token")
        return principal
    # cookie session
    sid = request.cookies.get(SESSION_COOKIE)
    if not sid:
        raise HTTPException(401, "authentication required")
    session = auth.get_session(sid)
    if not session:
        raise HTTPException(401, "session invalid or expired")
    # CSRF for cookie-auth mutations
    if request.method not in SAFE_METHODS:
        token = request.headers.get(CSRF_HEADER, "")
        if not token or token != session["csrf_token"]:
            raise HTTPException(403, "CSRF token missing or invalid")
    return session["principal_id"]
