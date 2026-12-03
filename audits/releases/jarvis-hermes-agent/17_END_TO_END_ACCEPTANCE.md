# 17 — End-to-End Acceptance (Live Hermes + Trade Bharat)

## 1. Live Hermes Run Execution (`hermes.run_submit`)
- Submitted prompt via `aegis-sidecar.mjs`: *"Use your GitHub or terminal/MCP tools to check my GitHub (adarshjiiidev) for any repository matching Trade Bharat and report the exact result. Do not clone yet."*
- **Observed real tool & SSE execution:**
  1. `tool.started` / `tool.completed`: `skill_view` (`github`)
  2. `tool.started` / `tool.completed`: `terminal` (`gh repo list adarshjiiidev --limit 100`)
  3. Streamed `message.delta` tokens -> `run.completed`: *"Found repository adarshjiiidev/trade-bharat. It is a private repository described as \"TradeBharat — Indian markets terminal with live charts, options paper trading, alerts and news\", created on November 29, 2026."*
- **Protected Services:** `aegis.service` (PID `1099`, `8765`) and `aegis-2.4.0-rc1.service` (PID `1098`, `8770`) remained active and untouched.
