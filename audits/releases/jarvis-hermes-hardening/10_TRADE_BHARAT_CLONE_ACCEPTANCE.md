# 10 — Trade Bharat Clone Acceptance

- **Controlled Fixture Test (`mcp_security_hardening.test.mjs`):**
  - Verified full approved clone flow against a local bare Git fixture: pending approval created -> `decideApproval(..., 'approved')` -> one-time atomic consumption -> `gh` clone -> `visibility: 'private'`, verified `commit` hash, `branch`, and `README.md` inspection -> subsequent reuse rejected (`approval_already_consumed`).
  - Verified symlink destination rejection (`symlink_destination_rejected`) and existing destination rejection (`destination_already_exists`).
- **Live Private Repo (`adarshjiiidev/trade-bharat`):**
  - Discovery verified live via Hermes (`adarshjiiidev/trade-bharat`, private).
  - Live clone requires deliberate user click on **Approve Once** in the Jarvis popup (`MANUAL_VERIFICATION_REQUIRED` — never auto-approved or bypassed).
