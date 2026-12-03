# 08 — Agent Tools & Security Policies

- Docker daemon is not running on this host (`docker.sock` absent), so local container isolation is unavailable (`unavailable` / not assumed).
- AEGIS enforces governed tool wrappers (`SafeFS`, `Policy`, `jarvis_governance.py`, `aegis-mcp-bridge.mjs`) and `ASK` approval gates (`approvals.mode` never set to `off`, no YOLO mode).
- `SAFE` operations (public GitHub search, SafeFS reads, memory search, status) execute without blocking; `ASK` operations (file writes, repository clones, approvals) require explicit authorization; `BLOCK` operations (path traversal, symlink escape, secret extraction, wildcard binds) are rejected.
