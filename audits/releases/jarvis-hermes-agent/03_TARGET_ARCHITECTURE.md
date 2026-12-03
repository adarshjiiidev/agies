# 03 — Target Architecture (3-Layer Integration)

1. **Layer A — Jarvis Compact Frontend (`apps/aegis-2.4.0-rc1/src/App.tsx`, `460x420`):**
   - Preserves compact header (`JARVIS`, `Chat`, `Memory`, `Work`, `Settings`, `Expand`, `Hide`) and bottom bar (`Input`, `Send`, `Mic`, `Screen`, `Stop`).
   - Streams live `agent.*` events (`assistant_delta`, `tool_started`, `approval_required`, `run_completed`), prevents duplicate sends, restores active run status after `Hide`/reopen, and routes `Stop` to `hermes.run_stop`.
2. **Layer B — AEGIS FastAPI Governance Authority (`apps/api/aegis_api/hermes_bridge.py`, `routers/hermes_r.py`):**
   - Sole authority for auth (`require_principal`), session mapping (`hermes_sessions`, `hermes_runs` SQLite tables), SafeFS, single-use approvals, SecretStore, and redacted audit logs.
3. **Layer C — NousResearch Hermes Agent Runtime (`v0.23.6`, loopback `127.0.0.1:8642`):**
   - Executes agentic planning, tool calls, SSE run streaming, and subagent delegation, connected to AEGIS governed tools via `aegis-mcp-bridge.mjs`.
