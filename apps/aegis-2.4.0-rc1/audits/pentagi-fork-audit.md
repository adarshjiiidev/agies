# PentAGI Fork Audit (`adarshjiiidev/pentagi.git` @ `cffed9485aa1cca70762cd08a57ac62a80406258`)

## 1. Fork vs. Official Upstream Comparison
- **User Fork:** `https://github.com/adarshjiiidev/pentagi.git` (`main` @ `cffed9485aa1cca70762cd08a57ac62a80406258`)
- **Official Upstream:** `https://github.com/vxcontrol/pentagi.git` (`main` @ `cffed9485aa1cca70762cd08a57ac62a80406258`)
- **Diff Finding:** The user fork is at exact commit parity (`0` commits ahead, `0` commits behind) with `vxcontrol/pentagi` `main` (`cffed94 docs: the README links Graphiti to its public repository and names the image PentAGI runs`).

---

## 2. Backend Architecture & Agent Runtime (`backend/`)
- **Language & Entrypoints:** Go 1.24 (`backend/go.mod`), main daemon at `backend/cmd/pentagi/main.go`, installer TUI at `backend/cmd/installer/`, and test harnesses `ctester`, `etester`, `ftester`.
- **APIs:**
  - **GraphQL (`backend/pkg/graph/`, `backend/gqlgen/gqlgen.yml`)**: Subscriptions and mutations for flows, tasks, subtasks, message logs, terminal streams, screenshot artifacts, assistant conversations, providers, knowledges, resources, and templates.
  - **REST (`backend/pkg/server/`)**: Authentication (`/api/v1/auth/*`), health, flow file downloads, uploaded resources, and OpenAPI analytics (`backend/docs/analytics_api.md`).
- **Database Ownership (`backend/migrations/sql/`)**:
  - 38 sequential Goose PostgreSQL + `pgvector` migrations (`20241026_115120_initial_state.sql` through `20260722_120000_embedding_metadata_indexes.sql`).
  - Core tables: `users`, `roles`, `privileges`, `flows`, `tasks`, `subtasks`, `msgchains`, `msglogs`, `termlogs`, `searchlogs`, `vecstore_logs`, `screenshots`, `containers`, `providers`, `prompts`, `api_tokens`, `user_preferences`, `flow_templates`, `user_resources`, `knowledges`, `toolcalls`.
  - **Architectural Decision:** PentAGI retains its own internal data model and isolated execution storage. Its tables are NEVER merged into AEGIS SQLite. AEGIS interacts exclusively through the authenticated `PentAGISecurityLabAdapter` (`/api/aegis/pentagi/*`) and imports verified findings via explicit provenance-tagged artifacts.

---

## 3. Frontend Architecture (`frontend/src/`)
- **Routes & Screens (`frontend/src/pages/`)**:
  1. `dashboard`: Engagement metrics, cost growth, active flows, provider distribution.
  2. `flows`: Flow creation, specialist agent graph (`pentester`, `coder`, `installer`, `searcher`, `memorist`, `adviser`, `reflector`, `enricher`, `reporter`), live terminal output, message logs, tool calls, browser screenshots, and flow files.
  3. `knowledges`: Episodic/semantic security findings and Graphiti/Neo4j entity explorer.
  4. `resources`: Uploaded target scope files, wordlists, and artifacts.
  5. `templates`: Reusable security assessment playbooks.
  6. `settings`: Provider configs (`OpenAI`, `Anthropic`, `Gemini`, `Ollama`, `OpenRouter`, `DeepSeek`, `Mistral`, `xAI`, `Minimax`), API tokens, and user preferences.

---

## 4. Licensing & EULA (`LICENSE`, `EULA.md`, `NOTICE`)
- **Source Code License:** MIT License (`Copyright (c) 2025 PentAGI Development Team`).
- **Supplemental Agreement:** `EULA.md` mandates:
  - **Acceptable Use:** Exclusively for authorized penetration testing and security assessments where the operator holds explicit permission from the network owner.
  - **Prohibition on Critical Infrastructure:** Must not be used against critical infrastructure or unauthorized networks.
  - **Data Privacy:** Operator is solely responsible for GDPR/CCPA compliance and data sent to third-party LLMs or search engines.
- **AEGIS Enforcement:** AEGIS enforces `EULA.md` technically in code by requiring a non-empty `authorizationBasis`, an explicit CIDR/hostname `targetAllowlist`, an L5 operator approval lease, and local-first P0 privacy guards before any PentAGI engagement can transition from `SCOPED` to `RUNNING`.
