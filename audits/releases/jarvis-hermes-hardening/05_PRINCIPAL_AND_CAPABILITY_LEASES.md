# 05 — Principal & Capability Leases

- Every run and approval binds `principal_id` (`local-admin`) and `run_id`.
- `GovernanceStore.issueLease` issues short-lived scoped leases bound to `(principal_id, run_id, tool, resource, expires_at_ms)`.
- `API_SERVER_KEY` and `admin.token` are never forwarded to frontend, QML, or Hermes model prompts.
