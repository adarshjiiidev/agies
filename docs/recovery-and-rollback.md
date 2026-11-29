# Recovery & Rollback
- `aegis backup [dest]` (verified tar of db+secrets; source untouched). `aegis restore <backup>`: extract to staging, `PRAGMA integrity_check`, **move current aside to `*.pre-restore`** (nothing destroyed), swap. Migrations re-apply (non-destructive). Restart recovery marks stale running tasks `interrupted`. Keep rollback copy. PentAGI separate recovery. Ryoku `ryoku rollback`. 
- No unreviewed destructive migration; no replacing DB; no deleting user data.
