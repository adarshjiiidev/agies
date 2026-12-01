# JARVIS_MEMORY_AND_PRIVACY_MAP — upstream af7465f → AEGIS

## Upstream read/write boundaries (exact source)
- `sidecar/secondbrain.mjs`: locations `root`, `_raw` (evidence; **never write**), `_context`/wiki (memory), `_research`, `projects`, `.agents/skills`; `checkSecondBrain`/`checkLocation` resolve symlinks and refuse home itself/outside-home; `createBrain` writes starters only with `wx`; `AGENTS.md` preferred over `CLAUDE.md`, 6000-char cap; `secondBrainBlock()` injected into system prompt (`sidekick.mjs:886`).
- `sidecar/store.mjs`: `writeJson` atomic 0600 temp + fsync + rename, `.bak`, serialized writes; corrupt files renamed `*.corrupt-<time>`; sessions (60) with `forDisk()` replacing image parts with `SHOT`; `fitContext()` keeps only newest 3 image-bearing messages; facts cap 150; commitments/reminders with repeats.
- `sidecar/brain.mjs`: side memory passes on a cheap model; `FACT_RULES` reject secrets/assistant actions/date-bound items; `parseBrain()` redacts with `redactText` + `environmentSecrets(process.env)` and drops card-like numbers.
- `sidecar/skills.mjs`: `~/Jarvis/Skills`, 0700 dirs/0600 files, redaction, readonly second-brain skills, install always confirmed.
- `sidecar/sync.mjs`: scrypt + AES-256-GCM encrypted shared folder, commitments/facts only, newest-wins + tombstones, brake when >half removed; passphrase never stored (derived key in OS secret store).
- `sidecar/secrets.mjs`: macOS Keychain / Windows DPAPI / Linux Secret Service; no plaintext fallback; keys never in argv.
- Privacy docs: `PRIVACY.md`, `SECURITY.md` verbatim in vendored copy.

## AEGIS mapping (authority preserved)
- AEGIS FastAPI remains the **only** owner of memory, audit, principal isolation, approvals and SafeFS. Upstream `memory.json` / session store / sync are **not imported**; no second memory system.
- The new `build_context()` in `apps/api/jarvis_governance.py` exposes **counts only** (`memoryCandidates`, `auditEvents`, agents/workers/tasks/approvals), never private memory text, screenshot content, credentials, tokens or audit payloads. Audit of classification calls stores only `{kind, level}`.
- Upstream "raw is read-only evidence" discipline is enforced in `classify_path(read_only=[...])` and AEGIS SafeFS registered roots (read-only workspace, writable data root).
- Upstream secret redaction adapted as `redact()` with key/email/home patterns; tests assert no leaks.

## Screen privacy
Upstream temp screenshots are deleted after encoding (`imageBlock`), portal copies removed (`remove_portal_file`), Jarvis excluded from its own captures, overlays faded during capture. AEGIS keeps the same discipline: no automatic screenshot storage, explicit consent, secret redaction; screen workspace remains client-side/simulated until an authorized provider is configured. No screenshot contents enter diagnostics or Git.

## Verification
9 governance tests + 61 FastAPI tests passed. Live `/api/aegis/jarvis/context` authenticated 200; response contains `<aegis-state>`, `contains_private_memory:false`, `contains_credentials:false`, `no_external_call:true`. No secrets in reports/logs.
