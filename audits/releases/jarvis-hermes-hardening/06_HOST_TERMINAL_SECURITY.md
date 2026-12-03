# 06 — Host Terminal Security & #07 — Hermes Execution Backend

- **Isolation Posture:** Docker daemon is not running (`docker.sock` absent); `firejail` and `podman` are not installed; `/usr/bin/bwrap` is present on host.
- **Hardening Applied (`~/.hermes/config.yaml`):**
  - `agent.disabled_toolsets: [terminal, code_execution]` — verified live on `127.0.0.1:8642/v1/toolsets` (`('terminal', False)`, `('code_execution', False)`).
  - `approvals.mode: smart`, `cron_mode: deny`, `single_query_mode: deny`, `unattended_mode: deny`, `approvers_only: true`.
- **Systemd Hardening (`aegis-hermes-gateway.service`):** `MemoryMax=1500M`, `NoNewPrivileges=yes`, `PrivateTmp=yes`, `ProtectSystem=full`, `ProtectControlGroups=yes`, `ProtectKernelTunables=yes`.
