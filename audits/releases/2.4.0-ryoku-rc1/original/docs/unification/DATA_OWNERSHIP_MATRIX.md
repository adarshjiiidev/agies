# AEGIS Unified Platform — Data Ownership & Migration Matrix

## 1. Data Authority Boundaries

| Data Domain | Canonical Authority | Storage Engine / Format | Access & Mutation Policy | Backup & Migration Support |
| :--- | :--- | :--- | :--- | :--- |
| **User Preferences, Jarvis State & Configuration** | **AEGIS Core** | AEGIS Canonical State Store (JSON/SQLite snapshot) | Mutated only via authenticated `/api/aegis/jarvis/*` and `/api/aegis/governance/*` | Included in `aegis backup` / `aegis restore` |
| **Missions, Tasks, Four-C Plans & L5 Approval Leases** | **AEGIS L5/L6** | AEGIS Canonical State Store | Single-use approval tokens enforced server-side with expiration timestamps | Included in verified snapshot bundle |
| **T0–T8 Memory Records, Provenance, Facts & Commitments** | **AEGIS L4** | AEGIS Canonical Memory Store | Every record carries `source`, `privacyTier` (`P0`/`P1`/`P2`), `trustLevel`, `reviewStatus`, and `conflictsWith` | Full export, conflict resolution, and audited deletion |
| **Tamper-Evident Audit Chain** | **AEGIS L5 Audit** | Append-only SHA-256 Hash Chain | Append-only; verified via `verifyAuditChain()` (`genesis -> head`) | Integrity checked before & after every migration/restore |
| **Second Brain PARA Vault (`root`, `_raw`, `_context`, `_research`, `projects`, `.agents`)** | **User Filesystem (Governed by AEGIS L4)** | Markdown & directory tree under `~/Desktop/Second Brain` | `_raw` is strictly immutable (`rawReadOnly: true`); mutations outside `_raw` require L5 capability policy | Non-destructive directory check & creation |
| **PentAGI Security Flows, Tool Logs & Internal Vector/Graph Store** | **PentAGI Subsystem** | Isolated PentAGI Runtime Store (PostgreSQL/`pgvector` + optional Graphiti/Neo4j) | Never merged into AEGIS database; approved findings imported into AEGIS L4 via provenance adapter | Exported as immutable engagement evidence bundles |
| **Ryoku Desktop & Quickshell Plugin State** | **Ryoku Desktop Host** | `$XDG_STATE_HOME/ryoku/plugins/aegis` & `plugins.json` | Managed exclusively via `pluginApi.saveSetting()` and `ryoku plugin add` | Validated by `ryoku plugin validate` |
| **Provider API Keys & Secrets** | **AEGIS L2 Secret Store** | Server-side protected credential vault | Never returned to browser bundle; UI receives only boolean `keySaved: true/false` | Redacted from logs, telemetry, and diagnostic exports |

---

## 2. Safe Migration & Rollback Protocol
1. **Pre-Migration Backup**: `createBackupSnapshot()` captures a SHA-256 checksummed copy of all memory records, missions, approvals, Jarvis settings, and the audit chain.
2. **Audit Verification Gate**: `verifyAuditChain()` must return `valid: true` on both source and migrated state before cutover.
3. **Deterministic Rollback**: `restoreBackupSnapshot(snapshotId)` atomically restores the verified pre-migration state and appends an audit checkpoint.
