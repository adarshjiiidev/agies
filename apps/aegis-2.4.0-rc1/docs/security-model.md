# AEGIS Security, Privacy, Memory & Recovery Documentation

Full specifications are cross-referenced in `docs/unification/`:
- **API Contracts:** See `docs/unification/API_CONTRACT_CATALOG.md`.
- **Security Model (L5 Governance & SHA-256 Audit Chain):** Deny-by-default execution, descriptor-relative filesystem path validation (rejecting `..`, null bytes, and symlinks escaping workspace), single-use expiring L5 approval leases enforced server-side, and cryptographic SHA-256 `prevHash -> hash` audit chain (`verifyAuditChain()`).
- **Privacy Model (P0/P1/P2 Routing):** Default `P0` (Local-Only). Prompts, memory records, or code classified as `P0` are blocked from cloud egress. `P1` requests require explicit per-request operator egress consent. Zero telemetry (`telemetry: false` fixed).
- **Memory Model (L4 T0–T8 & Second Brain):** Typed records across Working (`T0`), Episodic (`T1`), Semantic (`T2`), Procedural/Skill (`T3`), Project Graph (`T4`), Security Finding (`T5`), Commitment (`T6`), Vault Raw Evidence (`T7`, read-only `_raw`), and Audit Checkpoint (`T8`). Automatic conflict detection when new facts contradict existing records.
- **PentAGI Security Lab:** See `docs/unification/PENTAGI_SECURITY_LAB.md` and `audits/pentagi-security-review.md`.
- **Recovery & Rollback:** Verified snapshot creation (`POST /api/aegis/backup`) and atomic rollback (`POST /api/aegis/restore`) with pre- and post-restore audit hash chain verification.
