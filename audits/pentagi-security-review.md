# PentAGI Security Review

Reviewed exact fork @ cffed94 vs upstream. **Release-blocking issue confirmed in the fork itself**, mitigated by AEGIS integration posture. PentAGI runtime was **not** started here (Docker daemon down) → isolation must be tested in deployment (Phase 10) before any real target.

## Confirmed in fork source (not assumed)
1. **Host Docker socket exposure risk.** `.env.example`: `DOCKER_INSIDE=false` default BUT `# DOCKER_INSIDE=true mounts the host Docker socket into every sandbox container … exploited via prompt injection to escape the sandbox and reach the host (issue #337)`; `DOCKER_SOCKET=/var/run/docker.sock`; **`DOCKER_NET_ADMIN=true`** default; `DOCKER_ALLOWED_IMAGES` empty = no restriction; `DOCKER_IMAGE_SELECTION_MODE` default lets the **model choose image**. `Dockerfile`: `Establish non-privileged execution context with docker socket access`. `README`: `docker-compose.yml` runs PentAGI **as root** because it needs `docker.sock`. There IS an optional `DOCKER_INSIDE_POLICY_TESTS` isolation self-test + `DOCKER_INSIDE_HOST`/socket-proxy path in this fork, but **they are off by default** and raw-socket mounting remains available. 
2. **Network exposure.** `DOCKER_PUBLIC_IP=0.0.0.0`. PentAGI binds its own service; AEGIS keeps it on isolated network + loopback admin.
3. **Lawful-use.** MIT + EULA restrict to lawful pentest/research; no inherent attack tools; user responsible. We add AEGIS scope + authorization.
4. **Secrets.** PentAGI needs LLM keys + DB creds; AEGIS never exposes them to browser; not in AEGIS DB; separate protected config.
5. **Prompt injection.** Agent processes untrusted target content; sandbox + no host socket + no host creds + egress allowlist required; AEGIS treats PentAGI outputs as untrusted data.

## AEGIS hardening (implemented adapter + documented; runtime isolation test pending Docker)
- **Default `DOCKER_INSIDE=false`.** Never auto-mount host `/var/run/docker.sock`. (`PentagiAdapter.worker_config_preview` → `DOCKER_INSIDE=false`, `mount_host_docker_socket=false`.)
- Nested Docker → **dedicated isolated worker daemon** OR least-privilege authenticated socket proxy (Tecnativa docker-socket-proxy), separate admin; not our choice to silently enable.
- **Network + filesystem isolation**; ephemeral scratch; no host creds/personal data in worker; no-new-privileges; resource limits (cpu/mem/pids); `DOCKER_NET_ADMIN=false` recommended; **`DOCKER_ALLOWED_IMAGES` pinned**; image selection not left to model; **egress allowlist**.
- **Worker lifecycle recorded** in AEGIS audit; **cleanup verified** for completed/abandoned workers.
- **Authorization.** Every engagement: named scope, explicit target allowlist, recorded authorization basis, operator-approved start, expiration, budgets, stop, immutable AEGIS run record, logs+evidence. `target_is_safe` refuses non-allowlisted + loopback/link-local/multicast + `localhost`. **No unrestricted scanning/exploitation. No automatic local machine / surrounding network target.** No raw shell/Docker exposed to model.
- **Approval re-validated at execution** in backend (`authorize_execution`, single-use, scope, principal, expiry).
- **Authenticated boundary.** PentAGI creds server-side; browser never sees them; PentAGI store stays separate; AEGIS receives approved summaries/artifacts only.

## Release gates (PentAGI)
NOT_RELEASE_READY until: real Docker/Podman isolation test passes; `DOCKER_INSIDE=false` confirmed; no host socket; pinned images; egress control; scope+approval tests; cleanup verified; EULA+MIT reviewed; no raw Docker exposed; service auth. **Currently BLOCKED: Docker daemon not running in this environment.**
