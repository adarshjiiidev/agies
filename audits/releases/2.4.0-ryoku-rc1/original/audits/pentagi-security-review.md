# PentAGI Security Review & Container Isolation Hardening

**Evaluated Commit:** `cffed9485aa1cca70762cd08a57ac62a80406258`  
**Inspected Modules:** `backend/pkg/docker/client.go`, `backend/docs/docker.md`, `docker-compose.yml`, `.env.example`

---

## 1. Critical Security Findings in Default Upstream Configuration

### Finding P-CRIT-01: Host Docker Socket Exposure (`DOCKER_INSIDE=true` Risk)
- **Evidence in `backend/docs/docker.md` & `backend/pkg/docker/client.go`:**
  - `defaultDockerSocketPath = "/var/run/docker.sock"`
  - When `DOCKER_INSIDE=true` is enabled in PentAGI without an isolated worker daemon, PentAGI bind-mounts `/var/run/docker.sock` directly into the agent's sandbox worker container (`SpawnContainer`).
  - As explicitly warned in `backend/docs/docker.md`, a prompt-injected security agent running inside the worker container can invoke the mounted Docker socket to spawn a privileged container on the host with `-v /:/host`, achieving instant root-equivalent host takeover.
- **AEGIS Hardening Control (Mandatory Release Gate):**
  1. `DOCKER_INSIDE=false` is enforced as an immutable baseline invariant in the AEGIS PentAGI adapter (`src/core/pentagiEngine.ts`). Any attempt to submit an engagement or worker configuration with `dockerInside: true` or `/var/run/docker.sock` volume mounts is **REJECTED (`BLOCKED`)** by the AEGIS L5 Policy Engine.
  2. Nested container execution requires either a rootless Podman/Docker socket proxy (`readOnlySocketProxy: true`, `noNewPrivileges: true`, `capDrop: ['ALL']`) or a dedicated remote TLS worker endpoint (`DOCKER_HOST=tcp://worker-sandbox:2376`).

### Finding P-HIGH-02: Unbounded Network & Localhost/LAN Scanning Risk
- **Evidence:** Upstream PentAGI flows accept free-text user prompts without an enforced network-level target allowlist at the flow creation API layer.
- **AEGIS Hardening Control:**
  - Every engagement created in AEGIS Security Lab requires:
    - `scopeName`: Named assessment engagement.
    - `targetAllowlist`: Explicit array of authorized domains, IPs, or CIDRs (validated; wildcard `*`, `0.0.0.0/0`, and unauthorized host loopback/LAN broadcast targets are rejected).
    - `excludedTargets`: Mandatory exclusion list (defaults to host control-plane ports `127.0.0.1:3000`, `127.0.0.1:8765`, and private SSH/keychain paths).
    - `authorizationBasis`: Recorded ticket, contract ID, or written owner authorization reference.
    - `l5ApprovalId`: Single-use L5 operator approval token verified at execution start.
    - `budgets`: Enforced `maxDurationMinutes`, `maxToolCalls`, `maxRequestsPerSecond`, and `memoryLimitMb`.

### Finding P-MED-03: Persistent Background Stack Resource Consumption
- **Evidence:** Upstream `docker-compose.yml` + `docker-compose-graphiti.yml` + `docker-compose-langfuse.yml` launches 12+ permanent containers (`pentagi`, `pgvector`, `scraper`, `neo4j`, `graphiti`, `clickhouse`, `minio`, `redis`, `langfuse-web`, `langfuse-worker`, `otelcol`, `grafana`).
- **AEGIS Hardening Control:**
  - PentAGI runs in **Lazy On-Demand Activation Mode** (`OFF_UNTIL_REQUESTED`).
  - Zero PentAGI worker containers run at desktop boot. Workers are provisioned on demand only when an L5-approved engagement starts and are deterministically torn down and verified clean (`workerState: 'CLEANED_UP'`) when the engagement finishes or is stopped.
