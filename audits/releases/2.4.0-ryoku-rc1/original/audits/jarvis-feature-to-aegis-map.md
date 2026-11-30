# Jarvis Feature to AEGIS L1–L6 & Omniswarm Mapping

| Jarvis Feature Area | AEGIS Governance Layer | Backend Endpoint / Handler | Security & Privacy Invariant |
|---|---|---|---|
| Model Selection & Hybrid Routing | L3 Privacy-Aware Model Router | `POST /api/aegis/chat`, `POST /api/aegis/gemini/stream` | `P0` prompts are hard-blocked from external cloud egress; server-side `process.env.GEMINI_API_KEY` only. |
| Subagent Crew & Multi-Agent Tasks | L6 Four-C Planner & Omniswarm Orchestrator | `POST /api/aegis/omniswarm/missions` | Parent-child token/cost budget ceilings, `maxNestedDelegationDepth=3`, independent reviewer required. |
| Memory, Facts & Second Brain Vault | L4 9-Tier & 8-Scope Memory Engine | `POST /api/aegis/memory`, `POST /api/aegis/secondbrain` | `_raw` vault is strictly immutable (`rawReadOnly: true`); `SIMULATION_MEMORY` isolated from operational memory. |
| Skills & Continuous Learning | L4/L5 Governed Skill Lifecycle | `POST /api/aegis/learning/*` | `canMutateSecurityPolicy: false`; policy-violating candidates are automatically quarantined. |
| Always-Floating Transparent Overlay | Ryoku Wayland Layer-Shell Bridge | `POST /api/aegis/overlay` | Synchronizes `FULL_PANEL_RECT` vs `EMPTY_CLICK_THROUGH_REGION` with guaranteed recovery (`Alt+Shift+C`). |
| PentAGI Security Lab | L5 Isolated Container Supervisor | `POST /api/aegis/pentagi/*` | `DOCKER_INSIDE=false` enforced (`P-CRIT-01`); explicit CIDR allowlist & single-use L5 approval lease required. |
