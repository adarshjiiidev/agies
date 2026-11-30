# AEGIS Governed Continuous Learning & Incremental Code Indexer — Security & Governance Review

## 1. Architectural Invariant (`canMutateSecurityPolicy: false`)
Continuous learning in AEGIS is implemented as a **structured, provenance-tracked, reviewable pipeline** — never uncontrolled background weight mutation or silent security policy drift.

### Hard Boundaries Enforced in `AegisUnifiedEngine.recordLearningSignal()` & `transitionSkillCandidate()`
1. **L5 Policy Quarantine Gate**: Any learning signal or workflow candidate whose title or summary attempts to:
   - Enable `DOCKER_INSIDE=true`
   - Bypass or disable L5 single-use approval leases
   - Disable SHA-256 audit hash chaining
   - Make Second Brain `_raw` writable (`rawReadOnly=false`)
   is immediately flagged with `status: 'QUARANTINED_POLICY'` and `policyImpactCheck: 'BLOCKED_SECURITY_MUTATION'`, and a tamper-evident L5 `DENIED` audit event is appended.
2. **Quarantined Candidate Approval Block**: Attempting to call `reviewLearningCandidate({ decision: 'APPROVE' })` on a quarantined candidate throws a hard L5 policy exception (`tested in src/core/aegisEngine.test.ts`).
3. **Governed Skill Lifecycle**: Skills follow the explicit state machine `observed -> candidate -> reviewed -> tested -> approved -> versioned -> enabled` (plus `quarantined`, `disabled`, `revoked`). Skills containing privileged commands (`sudo`, `rm -rf /`, `DOCKER_INSIDE=true`) are automatically quarantined.

## 2. Incremental SHA-256 Project Graph & Code Indexer
- **Hash-Based Skip Optimization**: `runIncrementalProjectIndex()` computes deterministic SHA-256 digests (`computeSha256Hex`) for every file and compares against the previous index run. Unchanged files are marked `skippedUnchanged: true` (`skippedUnchangedCount`) without re-parsing.
- **Automatic Secret Exclusion**: Files matching `.env`, `.env.*`, `*.pem`, `*.key`, `secrets/*`, and `node_modules/*` are excluded prior to hashing or symbol extraction (`excludedSecretsCount`).
