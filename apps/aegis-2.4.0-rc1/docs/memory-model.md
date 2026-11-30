# AEGIS Canonical Memory & Second Brain Model (`docs/memory-model.md`)

## 1. T0–T8 Memory Hierarchy
- **T0 Working Memory**: Active turn context and ephemeral scratchpad.
- **T1 Episodic Memory**: Timestamped conversation turns and recent activity (`jarvisState.recent`).
- **T2 Semantic Memory**: Long-term user facts (`jarvisState.facts`) with search and two-step armed deletion (`Forget`).
- **T3 Procedural Memory**: Learned skills and standard operating procedures (`jarvisState.skills`).
- **T4 Project Intelligence Graph**: Indexed repositories, symbol nodes, dependency edges, and security boundaries.
- **T5 Security Findings**: Verified PentAGI assessment artifacts imported with engagement ID, target scope, and CVE evidence.
- **T6 Commitments & Cadence**: Scheduled reminders (`jarvisState.commitments`) and recurring routines (`jarvisState.jobs`).
- **T7 Second Brain Vault (`_raw`)**: Read-only raw evidence (`rawReadOnly: true`), paired with `_context`, `_research`, `projects`, and `.agents`.
- **T8 Tamper-Evident Audit Checkpoints**: Cryptographic SHA-256 hash chain anchors.

## 2. Provenance & Conflict Resolution
Every ingested memory record includes `source`, `confidence`, `privacyTier`, `trustLevel` (`TRUSTED_USER` vs `UNTRUSTED_RETRIEVED`), and `reviewStatus`. Conflicting facts are flagged as `CONFLICT` and held for explicit operator resolution.
