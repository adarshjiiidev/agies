# 07 — Governed MCP Process Supervision

- **Module:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/mcp-supervisor.mjs`
- **Sidecar Integration:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/aegis-sidecar.mjs` (`mcp/list`, `spawning_disabled_by_default: true`)
- **Tests:** `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/mcp.test.mjs` + `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/test/fixtures/mcp-fixture-server.mjs`

## Security & Lifecycle Controls
- **Default-off:** `McpSupervisor` initializes with an empty executable allowlist (`new McpSupervisor([])`) in `aegis-sidecar.mjs`; registered servers default to `enabled: false`.
- **Registration validation:** Requires valid `id`, absolute non-wildcard `executable` present in `executableAllowlist`, validated `args` array, `toolAllowlist`, `version`, and `provenance`.
- **Sanitized Environment:** Spawns with `PATH` and explicit `allowedEnv` only; strips any variable matching `/SECRET|TOKEN|KEY|PASSWORD/i`.
- **Stdio JSON-RPC Lifecycle:** `initialize` -> `tools/list` -> `tools/call` with bounded timeout (`10s` default), `AbortSignal` cancellation, `SIGTERM`->`SIGKILL` stop, and `untrusted: true` output tagging.
- **Test Result:** `mcp.test.mjs` passed (registration, allowlist rejection, disabled-by-policy rejection, handshake, tool discovery, unapproved denial, approved untrusted call, timeout, cancellation, clean stop).
- **Status:** **Implemented and tested** with deterministic stdio fixture server; no external third-party MCP servers enabled.
