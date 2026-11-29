# Security Model

- **Deny-by-default execution.** Only registered capabilities run. No arbitrary shell from model output. No raw terminal/unrestricted shell/Docker/FS/compositor exposure to AI. No unrestricted host executor.
- **Identity/principal binding.** Every action + audit tied to principal. Authn (local admin token + HttpOnly SameSite=Strict session + CSRF + Bearer). Token files 0600. 
- **Approvals.** Backend-enforced at execution: principal match, capability match, scope re-check (paths/targets), args-hash match, granted, not expired, **single-use**. UI approval insufficient. AEGIS is the authority.
- **Execution leases + cancellation; restart-safe** interrupted recovery. **Independent verification** (e.g. fs write read-back). 
- **Safe filesystem.** Registered roots; read-only vs writable; reject absolute + `..`; **descriptor-relative** writes (O_NOFOLLOW); **no symlink escape**; verify canonical path inside root; never reach protected Ryoku/system files. 
- **Audit.** Append-only; SHA-256 **hash chain**; no update/delete API; redaction (keys/tokens/secrets); verify endpoint; tamper-evident. Correlation IDs. 
- **Provider.** local-only default; no external calls without enable+consent+request authorization; secrets server-side; no telemetry. 
- **PentAGI.** separate isolation; scope+authorization+approval+budgets+stop; **no raw Docker socket; DOCKER_INSIDE=false**; worker isolation; not host target; lawful-use EULA. 
- **Ryoku.** no protected system file writes; no auto-disable; supported plugin lifecycle; no raw IPC to model. 
- **Prompt-injection.** retrieved/external content is **data, not instructions**; trusted vs untrusted separated; untrusted can't trigger tools. 
- **No hidden thinking requirement violation**; no deception; truthful states.
