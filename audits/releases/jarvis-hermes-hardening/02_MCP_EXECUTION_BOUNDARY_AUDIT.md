# 02 — MCP Execution Boundary Audit & #03 — Approval Bypass Findings

## Finding Fixed (P0)
- **Previous Gap:** `aegis-mcp-bridge.mjs` JSON-RPC `tools/call` directly called `executeMcpTool()` without checking `policy: 'ASK'`, while `aegis-sidecar.mjs` `mcp.bridge_call` accepted a boolean `params.approved === true`.
- **Remediation:** Extracted central `authorizeAndExecute()` in `mcp_auth_store.mjs`. Both JSON-RPC `tools/call` and `mcp.bridge_call` route through it; `approved: true` is stripped and ignored; `MCP_TOOLS` schema no longer exposes `approved`.
