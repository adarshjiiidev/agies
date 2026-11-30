# AEGIS Governed Continuous Learning & Incremental Code Indexer Guide

## 7 Governed Learning Categories
1. `USER_PREFERENCE`: Coding conventions, shell tools, voice preferences, and desktop shortcuts.
2. `FACTUAL_MEMORY`: Candidate facts with provenance, confidence, and conflict detection (`T0–T8`).
3. `PROJECT_KNOWLEDGE`: Architecture notes, routes, and module boundaries.
4. `WORKFLOW_PATTERN`: Repeated multi-step sequences observed across sessions.
5. `EXPLICIT_FEEDBACK`: Operator directives (`REMEMBER_THIS`, `NEVER_DO_THIS`, `PREFER_X_OVER_Y`, `CORRECTION`).
6. `SKILL_CANDIDATE`: Governed lifecycle (`observed → candidate → reviewed → tested → approved → versioned → enabled` / `quarantined` / `revoked`).
7. `QUALITY_EVALUATION`: Fixed 24-prompt benchmark dataset runner with regression blocking and 1-click version rollback.

## Incremental SHA-256 Project Code Indexer
- Computes deterministic SHA-256 hashes for project files, extracts exported symbols, imports, and API routes, skips unchanged files on subsequent runs (`skippedUnchangedCount`), and automatically excludes `.env` and secret files (`excludedSecretsCount`).
