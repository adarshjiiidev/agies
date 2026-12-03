# 15 — Security & Approvals

- `HermesBridge` requires `require_principal` on every `/api/v1/hermes/*` endpoint; no anonymous proxy exists.
- `API_SERVER_KEY` is generated independently and stored in `~/.config/aegis/hermes.env` (`0600`), never in React, QML, localStorage, or git.
- `approvals.mode` is never set to `off`; destructive or host-changing MCP tools (`policy: 'ASK'`) require explicit approval (`Approve Once` / `Deny`).
- `SafeFS` enforces canonical root checks and symlink rejection; `sanitizeAgentText` / `sanitizeOutput` redact tokens and cap outputs at `8000` chars.
