# 21 — Tools and MCP

- **Native & Sidecar Tools:** `native.rs` (`capabilities()`), `aegis-sidecar.mjs` (`TOOLS`, `converse*`, `memory.*`, `projects.list`, `agents.list`, `screen.*`, `speech.status`), `jarvis_governance.py`.
- **MCP Supervisor:** `sidecar/mcp-supervisor.mjs` (default-off, absolute non-wildcard executable allowlist, secret-stripped env, `untrusted: true` results).
- **Status:** `PASS_AUTOMATED_TESTED` (`mcp.test.mjs` + `sidecar.test.mjs`).
