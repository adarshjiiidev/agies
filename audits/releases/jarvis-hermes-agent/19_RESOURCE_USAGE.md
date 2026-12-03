# 19 — Resource Usage

- **System RAM at baseline:** `7.5Gi` total, `3.4Gi` available, `15Gi` swap.
- **Hermes Gateway (`aegis-hermes-gateway.service`):** Bounded by systemd `MemoryMax=1500M` on loopback `127.0.0.1:8642`.
- **Child Subagents:** Bounded in UI/sidecar guidance; no unattended cron jobs enabled.
