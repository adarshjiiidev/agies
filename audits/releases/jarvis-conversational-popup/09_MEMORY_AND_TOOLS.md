# 09 — Memory and Tools

- **Single Authority:** FastAPI (`127.0.0.1:8770`) remains the sole authority for AEGIS memory, SafeFS, approvals, and audit logs.
- **Tool Catalog:** `aegis-sidecar.mjs` exposes allowlisted `aegis.health`, `aegis.agents`, `aegis.projects`, `aegis.diagnostics`, `aegis.memory.context` (`ASK`), `aegis.tasks.create` (`ASK`), `mcp/list` (disabled by default), and `converse*` / `screen.*` / `speech.status`.
- **Blocked Actions:** `os.click`, `os.type`, and `os.shell` remain `blocked`.
