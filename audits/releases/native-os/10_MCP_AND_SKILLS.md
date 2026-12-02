# 10 — MCP and Skills Integration

- **Skills Governance:** Skill lifecycle, quarantine, and benchmark rollback are governed by the AEGIS engine (`apps/aegis-2.4.0-rc1/src/core/aegisEngine.test.ts`) and FastAPI authority; newly installed skills are not auto-executed, and skill instructions are treated as untrusted data.
- **MCP Integration:** No arbitrary unvalidated MCP server process spawning is exposed in the native sidecar (`aegis-sidecar.mjs` restricts `tools/call` to the 6 FastAPI-backed tools in `TOOLS`).
- **Remaining Gap:** Dynamic user-approved external MCP server registration and transport supervision in the sidecar remain unimplemented beyond the governed FastAPI tool catalog.
