# 07 — AEGIS MCP Capability Bridge

- Implemented in `apps/aegis-2.4.0-rc1/apps/desktop/sidecar/aegis-mcp-bridge.mjs` (stdio JSON-RPC 2.0) and wired into `aegis-sidecar.mjs` (`mcp.bridge_list`, `mcp.bridge_call`).
- Exposes governed tools with explicit `SAFE` / `ASK` policies, `8000`-char output bounds, and secret redaction:
  - `aegis_status` (`SAFE`), `aegis_fs_list` (`SAFE`), `aegis_fs_read` (`SAFE`), `aegis_memory_search` (`SAFE`), `aegis_projects_list` (`SAFE`)
  - `aegis_github_search_repos` (`SAFE`), `aegis_github_inspect_repo` (`SAFE`)
  - `aegis_github_clone_repo` (`ASK` — clones into `/home/adarshjii/Projects/<name>`, rejects traversal, refuses overwriting existing directories, and inspects tree + `README.md` + `HEAD` commit).
