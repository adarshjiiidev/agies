# 20 — Final Acceptance

- **Central MCP Authorization & One-Time Approval Boundary (`mcp_auth_store.mjs`):** Implemented & security-tested (`11` sidecar/MCP tests passing, `0` `execFile` calls on all bypass probes).
- **Hermes Execution Hardening (`terminal` & `code_execution` disabled, `approvals.mode: smart`, systemd hardening):** Applied & verified live on `127.0.0.1:8642/v1/toolsets`.
- **Regression Suites:** `35` Rust + `11` Sidecar + `20` Frontend + `65` Python + `qmllint` exit `0`.
- **Build & Install:** Release binary, AppImage, and DEB built and installed (`aegis-native-companion.service` PID `40009` `active`), protected services `8765` & `8770` untouched.
- **Physical Desktop / Trade Bharat Live Clone Approval:** `MANUAL_VERIFICATION_REQUIRED`.
