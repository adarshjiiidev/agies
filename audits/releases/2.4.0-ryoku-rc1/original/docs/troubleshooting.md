# Troubleshooting & Diagnostics (`docs/troubleshooting.md`)

- **Run System Doctor**: Execute `./bin/aegis doctor` or open the **Diagnostics & Doctor** view in the primary interface to inspect component statuses (`READY`, `DEGRADED`, `NOT_CONFIGURED`, `UNAVAILABLE`, `BLOCKED`).
- **VoiceStudio / Local LLM Offline**: If `VoiceStudio` or `LM Studio` reports `NOT_CONFIGURED` / `UNAVAILABLE`, start the local daemon and click `Check again` in `Speaking` or `Model → Default`.
- **PentAGI Engagement Blocked (`P-CRIT-01`)**: Ensure `DOCKER_INSIDE` is `false`, `targetAllowlist` contains explicit hostnames/CIDRs (no `*` or `0.0.0.0/0`), `authorizationBasis` is filled, and the single-use L5 approval lease has been approved.
