# 07 — Hermes Execution Backend

- `Hermes Agent v0.23.6` (`a6d60eda2aa6`) runs on `127.0.0.1:8642` (`aegis-hermes-gateway.service`, `active`).
- Configured with `9router` (`http://127.0.0.1:20128/v1`, `ag/gemini-4-carbon-high`) and `google` (`gemini-3.5-flash-lite`) fallback.
- Host terminal and `code_execution` are disabled; governed file/GitHub operations flow through `aegis-mcp-bridge.mjs` + `mcp_auth_store.mjs`.
