# 10 — Session & Run Lifecycle

- `HermesBridge` persists `(aegis_session_id, hermes_session_id, principal_id, project_id, active_run_id, active_turn_id)` in SQLite `hermes_sessions` and `hermes_runs`.
- `aegis-sidecar.mjs` tracks `activeHermesRun` and exposes `hermes.run_status`, allowing the compact UI to reopen after `Hide` and restore progress without resubmitting.
- `hermes.run_stop` aborts the active SSE stream and calls `POST /v1/runs/{run_id}/stop` on Hermes.
