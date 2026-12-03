# 04 — Hermes Installation & Service

- **Source & Venv:** Cloned `NousResearch/hermes-agent` tag `v0.23.6` to `/home/adarshjii/Projects/hermes-agent`, installed via `uv sync --no-dev` into `.venv` (`Python 3.14.10`), symlinked at `/home/adarshjii/.local/bin/hermes`.
- **Configuration (`0600`):**
  - `/home/adarshjii/.config/aegis/hermes.env` (`API_SERVER_ENABLED=true`, `API_SERVER_HOST=127.0.0.1`, `API_SERVER_PORT=8642`, generated 64-hex `API_SERVER_KEY`).
  - `/home/adarshjii/.hermes/.env` and `/home/adarshjii/.hermes/config.yaml` (`model.default: gemini-3.5-flash-lite`, `model.provider: google`, `approvals.mode: smart`, `mcp_servers.aegis-mcp-bridge`).
- **Systemd User Unit:** `~/.config/systemd/user/aegis-hermes-gateway.service` (`MemoryMax=1500M`, enabled and `active`, listening exclusively on `127.0.0.1:8642`).
