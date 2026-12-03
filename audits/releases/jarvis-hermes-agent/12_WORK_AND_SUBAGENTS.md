# 12 — Work & Subagents

- Compact UI `Work` tab displays live Hermes agent events (`agent.progress`, `agent.tool_started`, `agent.subagent_started`, `agent.subagent_completed`, `agent.run_completed`, `agent.run_failed`, `agent.run_cancelled`) alongside governed AEGIS projects and `Open Full Workspaces`.
- `Stop` invokes `hermes.run_stop` to abort the SSE stream and request Hermes run/subagent cancellation.
- `Hide` hides the compact window without interrupting active background work.
