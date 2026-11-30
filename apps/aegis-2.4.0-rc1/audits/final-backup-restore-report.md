# Phase 12 — Backup & Restore Verification Report

- **Target A Automated Verification:** `verified_target_a` (Test 7 in `src/core/aegisEngine.test.ts` creates a SHA-256 verified snapshot, mutates state, restores the snapshot, and verifies exact hash and state restoration).
- **Target B CLI Verification Command:**
  ```bash
  ./bin/aegis backup pre-release-rc1
  ./bin/aegis restore latest
  ```
