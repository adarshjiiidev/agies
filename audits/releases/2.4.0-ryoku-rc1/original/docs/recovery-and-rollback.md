# Recovery, Backup & Rollback Guide (`docs/recovery-and-rollback.md`)

1. **Create Verified Backup**: Click `Create Verified Backup` in **L5 Governance & Audit** or run `./bin/aegis backup`. Every snapshot records its SHA-256 state checksum, record counts, and head audit hash.
2. **Verify Audit Chain**: Run `Verify SHA-256 Audit Chain` (`POST /api/aegis/audit/verify`) to confirm zero tampering across all L1–L6 events.
3. **Atomic Restore**: Select any verified snapshot and click `Restore Snapshot` (`POST /api/aegis/restore`). The engine restores memory, missions, Jarvis settings, and capabilities, and records a tamper-evident restore checkpoint.
