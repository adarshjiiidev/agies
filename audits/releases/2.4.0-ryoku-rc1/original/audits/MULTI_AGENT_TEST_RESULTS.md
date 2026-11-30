# Multi-Agent & Omniswarm Test Results (`MULTI_AGENT_TEST_RESULTS.md`)

## 1. Automated Unit & Integration Test Execution (`node:test`)
- **Command**: `npx --yes tsx --test src/core/aegisEngine.test.ts`
- **Total Suites**: `1`
- **Total Tests**: `15`
- **Passed**: `15` (`100%`)
- **Failed**: `0`

## 2. Test Coverage Matrix
| Test # | Test Case Name | Verified Subsystems | Result |
|---|---|---|---|
| 1 | SHA-256 tamper-evident hash chain & tamper detection | L5 Audit Ledger (`computeSha256Hex`) | PASS |
| 2 | L3 privacy-aware model routing (`P0` local-only, `P1` consent, fallbacks) | L3 Router + Jarvis Providers | PASS |
| 3 | L4 T0–T8 memory provenance, conflict detection, review, deletion | L4 Memory Engine | PASS |
| 4 | L5 deny-by-default governance, immutable `_raw`, single-use leases | L5 Policy Engine & SafeFS | PASS |
| 5 | L6 Four-C Planner missions & 14-role AgentMoe delegation | L6 Four-C & AgentMoe Core | PASS |
| 6 | PentAGI Security Lab (`DOCKER_INSIDE=false`, CIDR scope, L4 export) | PentAGI Security Lab | PASS |
| 7 | 11 Jarvis Control Panel actions, Ryoku R1–R11, snapshot restore | Jarvis UI + Ryoku PluginKit | PASS |
| 8 | Governed Continuous Learning boundaries, skill quarantine, rollback | Continuous Learning Center | PASS |
| 9 | Incremental SHA-256 Project Code Indexer & secret file exclusion | Project Graph & Code Indexer | PASS |
| 10 | Always-Floating Overlay click-through & Wayland input region mask | Wayland Overlay Controller | PASS |
| 11 | Idempotent execution leases, cancellation & global search | Execution Leases & Search | PASS |
| 12 | 120-Agent typed workforce across 10 departments, 7 teams, 8 scopes | Omniswarm Workforce Registry | PASS |
| 13 | Multi-agent 7-stage Task DAG, typed messages, consensus & budget ceiling | Master Orchestrator & Judge | PASS |
| 14 | 5-Stage MiroFish & OASIS `v0.2.6` scenario simulation pipeline | MiroFish & OASIS Adapter | PASS |
| 15 | 6-Point Multi-Agent Security & Simulation Isolation Probe | L5 Security & Scope Firewall | PASS |
