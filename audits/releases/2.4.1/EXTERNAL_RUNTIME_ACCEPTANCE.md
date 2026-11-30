# EXTERNAL_RUNTIME_ACCEPTANCE — AEGIS 2.4.1

## Providers (authoritative; no credentials printed/reused)
Existing `/api/v1/providers*`: provider health, model discovery, explicit selection, user external consent, external-call audit metadata, provider_usage (usage/latency accounting in `provider_usage`; **not fabricated**), timeouts/error handling, **secure server-side secret store** (`.aegis/secrets`, keyring; **not browser/source/logs**; `POST /providers/{id}/secret` server-side), local-provider fallback + local-only. 
## Local keyring / server-side configuration (no keys in chat/source/frontend/logs)
Configure via existing backend `POST /api/v1/providers/{id}/secret` + `PUT /api/v1/providers/{id}` (authenticated; local keyring/secret store; **no value printed**) + `POST /api/v1/providers/local-only`. No provider key in frontend bundle. 
## Real external test
**NOT performed.** No valid provider already configured + authorized; none supplied. **`not_configured`.** Would require explicit external consent + authorized key + then test. 
## MiroFish / OASIS (external runtime acceptance)
Inspect adapters + provenance + license + source revision. **No official upstream source available locally; no `mirofish/oasis-reference`; no sidecar; no containers.** No auto-download arbitrary scripts; no system Python change; no auto-accept. 
**Not connected. NOT claiming startup/health/auth/scenario/progress/results/cancellation.** Simulated fixtures NOT live runtime. 
### Exact blocker + safe setup
Obtain **official upstream repo at pinned commit + verified license + reviewed dependency lock + isolated venv**; run sidecar on **assigned loopback**; authenticated AEGIS adapter; lifecycle + resource limits + timeout + cancellation + provenance + cleanup; output untrusted; no privileged auto-exec. If can't acquire safely → **blocked; unconnected.** 
## Not claimed
No external calls; no provider key; no MiroFish/OASIS runtime; no external service started.
