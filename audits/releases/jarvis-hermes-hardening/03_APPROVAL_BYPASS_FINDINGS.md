# 03 — Approval Bypass Findings

All 10 bypass vectors are now blocked prior to `execFile` invocation:
1. Direct JSON-RPC ASK call without approval -> `approval_required`
2. Model-supplied `approved: true` -> stripped/ignored -> `approval_required`
3. Forged/random `approval_id` -> `invalid_approval_id`
4. Expired approval (`now > expires_at_ms`) -> `approval_expired`
5. Approval from another run -> `approval_run_mismatch`
6. Wrong principal -> `approval_principal_mismatch`
7. Modified arguments (`repo` or `dest_name`) -> `approval_args_mismatch`
8. Reused consumed approval -> `approval_already_consumed`
9. Cancelled run -> `run_cancelled`
10. `BLOCK` tool -> `blocked_by_policy`
