# 11 — Session & Run Recovery

- `GovernanceStore` (`$AEGIS_DATA_DIR/hermes_governance.json`, `0600`) persists `sessions`, `runs`, `approvals`, and `leases` across sidecar restarts.
- `hermes.run_status` reconciles persisted `GovernanceStore` run status with live `HermesClient.getRun(rid)`.
- `hermes.run_stop` aborts the SSE stream, calls `govStore.cancelRunAndApprovals(rid)` (cancelling all pending approvals immediately), and calls `POST /v1/runs/{id}/stop`.
