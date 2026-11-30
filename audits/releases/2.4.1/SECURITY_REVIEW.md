# SECURITY_REVIEW — AEGIS 2.4.1

Defensive review + regression. **52 FastAPI tests passed** + new adapter tests. 

## Authorization / identity
`require_principal` deny-by-default; Bearer admin token (server-side, 0600, not in browser/logs) OR HttpOnly `aegis_session` SameSite=Strict + CSRF `x-csrf-token`; principal identity + **audit**; PUBLIC_PATHS unchanged (`/api/v1/health`,`/api/v1/auth/login`,`/api/v1/version`,`/aegis-runtime.js`). Adapter adds **no bypass**; unauthenticated→401; unsafe→403; unknown→404. Capability + scope + approval + ownership enforced by existing `policy`. `/api/v1/execute`,`/fs/write`,`memory` mutations, etc. unchanged. 
## Regression verified (test names)
auth, principal isolation (`test_untrusted_separated`,`test_scope_mismatch_path`), session+CSRF, capability denial (`test_unknown_capability_denied`), approval lifecycle (`test_approval_required_and_single_use`,`/approvals/*`), SafeFS (traversal/symlink/unknown-root/writable-root/approval), audit chain tamper, memory review, migration non-destructive + restart recovery + backup/restore roundtrip, `PRAGMA integrity_check`. 
## API schemas / CORS / CSP / secrets / SafeFS / audit / SSE / provider / external
Schemas validated (FastAPI); CORS unchanged (none); **CSP restrictive** (Tauri `default-src 'self'` + loopback connect; no remote scripts; no `unsafe-eval`); **secrets never in bundle/logs/unit/reports**; `.env*`+`!example`; `.aegis/secrets` 0600; `.gitignore`. SafeFS unchanged. Audit append. `/api/v1/events/stream` + `/api/aegis/*` read; auth. Agent outputs untrusted; no direct repo write w/o governed path; no model→shell. External calls explicit consent + local-only. 
## Ports / process
8765 unchanged + active; 8770 `127.0.0.1` only; no wildcard; no new external listeners; loopback-only. 
## Graceful shutdown / restart / backup / health
systemd `Restart=on-failure`; `NoNewPrivileges`; `PrivateTmp`; `tasks.recover_on_startup`; backup + restore tested; `/api/v1/health`,`/doctor`,`/api/aegis/diagnostics`. 
## Secret redaction (diagnostics + screen)
No secrets/personal content in diagnostics/export; `principal` omitted in export; screen secret redaction preserved. 
## Physical/hardware
No physical actuators; no hardware safety boundary; `SIMULATED_ONLY_NOT_PHYSICAL`. No automated trading. 
