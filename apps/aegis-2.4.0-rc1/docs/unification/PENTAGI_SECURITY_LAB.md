# PentAGI Security Lab — Isolated Subsystem Architecture & Controls

## 1. Isolation & Governance Workflow

```text
Operator defines Engagement Scope & Target Allowlist
                      |
                      v
AEGIS L5 Scope & Container Isolation Validator
  - Rejects wildcard (*) or 0.0.0.0/0 targets
  - Rejects missing authorizationBasis
  - Enforces DOCKER_INSIDE=false (Blocks /var/run/docker.sock mount)
                      |
                      v
Single-Use AEGIS L5 Operator Approval Lease Required
                      |
                      v
PentAGI Security Lab Adapter (/api/aegis/pentagi/*)
  - Lazy on-demand worker container activation
  - Specialist agents: Pentester, Searcher, Coder, Reporter, Reflector
  - Per-engagement time, tool-call, and RPS budgets
                      |
                      v
Immutable Findings, Tool-Call Trace & Worker Cleanup Verification
                      |
                      v
Reviewed Export into AEGIS L4 Memory (Provenance-Tagged)
```

## 2. Mandatory Security Invariants
1. **`DOCKER_INSIDE=false` Default & Hard Gate**: Verified by `validateWorkerIsolation()`. Any request attempting to mount `/var/run/docker.sock` or set `dockerInside: true` is blocked with error code `P-CRIT-01`.
2. **Explicit Target Allowlist**: Every tool call executed inside an engagement (`nmap_service_probe`, `nuclei_template_scan`, `http_header_audit`, `dependency_cve_audit`, `tls_cipher_inspect`) is checked against the engagement's `targetAllowlist` and `excludedTargets`. Out-of-scope targets are rejected before execution.
3. **Separate Data Ownership**: PentAGI flows, tool logs, and internal knowledge remain isolated from AEGIS SQLite. Only operator-selected findings are imported into AEGIS L4 Memory, preserving engagement ID, target scope, timestamp, confidence, and review status.
4. **Deterministic Teardown**: Stopping or completing an engagement terminates all sandbox workers and verifies `workerState === 'CLEANED_UP'`.
