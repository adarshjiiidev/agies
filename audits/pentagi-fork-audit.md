# PentAGI Fork Audit

Fork: `https://github.com/adarshjiiidev/pentagi.git` @ `cffed9485aa1cca70762cd08a57ac62a80406258`. Compared against official upstream `https://github.com/vxcontrol/pentagi` @ same commit. **No content differences at evaluated commit** (`diff -rq` excluding .git empty); fork has no extra branches/tags; upstream adds `dependabot/*` + release tags (v0.1.0…v2.2.0). Not a substitute; not merged.

## Backend architecture & agent runtime
- Go (`backend/go.mod`); `backend/cmd` (server, installer wizard, workers); `backend/pkg`; agent runtime in `backend/pkg/...`. Worker lifecycle + execution model via Docker worker containers.
- **REST** (`backend/fern`, OpenAPI) **and GraphQL** (`backend/gqlgen`, `frontend/graphql-schema.graphql`).
- **Database**: PostgreSQL + **pgvector** (`docker-compose.yml`, `backend/migrations/sql`, `sqlc`); separate data ownership; separate volume `pentagi-postgres-data`. **AEGIS does not merge this DB.**
- **Graphiti** optional (`docker-compose-graphiti.yml`); observability Langfuse (`docker-compose-langfuse.yml`); frontend pages dashboard/flows/knowledges/resources/settings/templates/login.

## Frontend
React 19 + Vite + TypeScript; pages `dashboard,flows,knowledges,login,oauth-result,resources,settings,templates`; GraphQL codegen; preserved as separate subsystem; AEGIS Security Lab exposes its workflows in the AEGIS experience + optional embedded PentAGI screens via authenticated boundary.

## Model/provider support
Multiple LLM providers configured in PentAGI settings; external provider keys live in PentAGI (not AEGIS DB/frontend); AEGIS privacy policy still governs what PentAGI may send. Not auto-enabled.

## File management & flow workspaces
Flow workspaces, uploaded resources, flow files; terminal + screenshot artifacts where supported; logs; tool-call observability; flow controls. Exposed through AEGIS adapter contracts (not raw DB).

## License & EULA
- `LICENSE`: **MIT** (Copyright 2025 PentAGI Development Team). `EULA.md` additional conditions: lawful penetration testing/research only; user responsible for legal compliance; self-deploy; not guaranteeing no misuse; proprietary downloaded tools not covered; MIT prevails for source conflicts. `NOTICE` + `licenses/` third-party. Read in actual fork + upstream. 
- AEGIS use: wrap PentAGI separately; preserve MIT + EULA; do not claim PentAGI itself is safe against prompt injection.

## Security history
See `pentagi-security-review.md`. Fork did not patch the host-Docker-socket concern; defaults must be hardened by integration.
