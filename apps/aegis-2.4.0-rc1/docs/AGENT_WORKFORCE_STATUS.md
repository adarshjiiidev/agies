# 120-Agent Omniswarm Workforce Status (`AGENT_WORKFORCE_STATUS.md`)

## 1. Department Breakdown (120 Typed Agent Definitions)
| Department ID | Department Name | Registered Roles | Primary Lead Agent | Default Privacy Scope |
|---|---|---|---|---|
| `EXECUTIVE_SUPERVISORS` | 0. Executive & Supervisors | 11 | `exec-master-orchestrator` | `P0` (Opt-in `P1` for Judge/Synthesis) |
| `RESEARCH_KNOWLEDGE` | A. Research & Knowledge Team | 15 | `res-director` | `P0` / `P1` Citation-Scoped |
| `SOFTWARE_ENGINEERING` | B. Software Engineering Team | 20 | `eng-architect` | `P0` Local Worktree |
| `SYSTEMS_DEVOPS` | C. Systems & DevOps (Ryoku) | 13 | `ops-ryoku-integration` | `P0` Local-Only |
| `DATA_INTELLIGENCE` | D. Data & Decision Intelligence | 10 | `data-scientist` | `P0` Local-Only |
| `WRITING_CREATIVE` | E. Writing & Creative Team | 10 | `wrt-director` | `P0` Local-Only |
| `PERSONAL_PRODUCTIVITY` | F. Personal Productivity Team | 9 | `prd-personal-assistant` | `P0` Local-Only |
| `SECURITY_DEFENSE` | G. Security & Defensive Ops | 8 | `sec-defensive-analyst` | `P0` Local-Only |
| `MEMORY_LEARNING` | H. Memory & Learning Team | 9 | `mem-retrieval-agent` | `P0` Local-Only |
| `SIMULATION_SWARM` | I. MiroFish & OASIS Swarm | 15 | `sim-director` | `SIMULATION_ISOLATED` |
| **TOTAL** | **10 Departments** | **120 Agents** | **7 Pre-Configured Teams** | **L5 Governed** |

## 2. Resource-Aware Worker Pool Scheduler
- Registered definitions (`120`) are lightweight typed manifests (`AgentDefinition`).
- Active concurrent worker pools adapt to hardware modes: `LOW_RESOURCE (2)`, `BALANCED (4)`, `HIGH_RESOURCE (8)`, or `MANUAL (1–12)`.
