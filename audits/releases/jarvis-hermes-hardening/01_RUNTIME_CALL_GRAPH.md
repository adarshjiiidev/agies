# 01 — Runtime Call Graph

```
User (Send / Click)
  -> App.tsx (compact 460x420)
    -> Tauri invoke("sidecar_call", "hermes.run_submit" / "hermes.run_approval" / "hermes.run_stop")
      -> main.rs -> sidecar.rs (JSONL stdio)
        -> aegis-sidecar.mjs
          -> HermesClient -> http://127.0.0.1:8642/v1/runs (Bearer API_SERVER_KEY)
          <- SSE /v1/runs/{id}/events -> sidecar.rs ("agent-event" + PresenceManager)
          -> Hermes spawns MCP aegis-mcp-bridge.mjs (stdio JSON-RPC)
            -> authorizeAndExecute() in mcp_auth_store.mjs (single boundary)
              -> Pending approval -> /tmp/opencode/aegis-pending-approval.json (0600)
              -> aegis-sidecar.mjs emits agent.approval_required -> App.tsx Approval Card
              -> User clicks Approve Once / Deny -> hermes.run_approval -> GovernanceStore
              -> Atomic consume (decision=approved, consumed=true) -> execFile (gh/git)
```
