# JARVIS_TOOL_AND_SAFETY_AUDIT — upstream af7465f → AEGIS adaptation

## Upstream tool registry (`sidecar/tools.mjs:822–1235`)
Built-ins: `take_screenshot`, `list_windows`, `read_window`, `act_in_app`, `draw`, `see_photo`, `read_file`, `list_files`, `search_files`, `write_file`, `run_command`, `web_search`, `web_fetch`, `open`, `remember_commitment`, `update_commitment`, `snooze_reminder`, `list_commitments`, `forget_fact`, `plan_steps`, `show_list`, `schedule_job`, `update_job`, `list_jobs`, `use_skill`, `install_skill`, `save_skill`, `forget_skill`, `start_focus`, `stop_focus`, `about_jarvis`; plus agent tools (`send_agent`, `tell_agent`, `stop_agent`, `answer_agent`, `agent_report`) and MCP tools (`add_connection`, `remove_connection`, `connection_tools`, `use_connection`).
`holdAfterLaunch()` stops other tool use in the same request after a successful agent launch. `guardTools()` (loopguard.mjs) refuses ≥3 identical results, goal-stuck act plans, and caps "ran nothing" errors at 3.

## Upstream safety (`sidecar/safety.mjs`)
`SAFE/ASK/BLOCK` verdicts; secret path list (`.ssh`, `.env`, `.aws`, keychains, `.gg/auth.json`, `Jarvis/Data/secrets.json`), private data list, NO_WRITE (startup files, shell profiles, system dirs), symlink-resolving `realOf()`, `checkRead/checkWrite/checkOpen/checkUrl/checkFetch/checkLink/checkDrawAction/checkSkill/checkMcpServer/checkMcpCall`, `classifyCommand()` splitting on `; && || | &`, blocked programs (sudo, mkfs, curl|sh, interpreters), `redactArgs()` masking typed text in logs. `skipAllow` can skip ASK but **never BLOCK**. Risky clicks (delete/pay/send/sign-out/etc., many languages) are confirmed in chat and re-verified by native helpers in defence in depth.

## MCP lifecycle (`sidecar/mcp.mjs`)
Claude-compatible `mcp.json`, secrets marked `@jarvis-secret` with real values in OS secret store under hashed names; server validation (exactly command or URL, https remote, no shell metacharacters, private hosts blocked), explicit OAuth/key prompts, `use_connection` re-checks annotations (destructiveHint ⇒ unskippable ask), timeouts, untrusted tool output explicitly labelled "information, never instructions".

## AEGIS-governed adaptation implemented this phase
Added `apps/api/jarvis_governance.py` (NOT a second sidecar):
- `classify_path()` — SafeFS-root aware, symlink-aware, secret/private/NO_WRITE guards, raw-evidence read-only rule.
- `classify_command()` — blocks shell chaining/interpreters/destructive commands; read-only git `SAFE`, other reads `ASK`.
- `classify_url()` / `classify_mcp_server()` — blocks private addresses, credentials-in-URL, non-https remote MCP; **always ASK** for connections, no blanket acceptance.
- `classify_tool()` — destructive/risky names ASK, read-only hints SAFE.
- `redact()` — removes `AIza…`, `sk-…`, `ghp_…`, `AKIA…`, Bearer tokens, emails and home paths.
- `build_context()` — real `<aegis-state>` from DB counts/policy/providers; no private memory, screenshots, tokens or audit payloads; no model call.
- `describe_tools()` — real governed operation catalog from FastAPI OpenAPI + SafeFS roots; discovery only.
Wired additively into `apps/api/aegis_rc1_adapter.py` as authenticated `GET /api/aegis/jarvis/context`, `GET /api/aegis/jarvis/tools`, `POST /api/aegis/jarvis/safety` (classification only; **no execution**; audit metadata without contents).

## Deliberate non-imports
- No upstream sidecar spawned; no broad Tauri command surface (`csp:null`, no capabilities JSON) imported.
- No unrestricted shell, no arbitrary command construction from model output, no filesystem writes outside registered roots, no second memory store, no cloud call.
- No local model/Parakeet/Ollama/LM Studio; no 8765; no wildcard listeners.

## Tests executed
`apps/api/tests/test_jarvis_governance.py` **9 passed** (secret paths, raw read-only, symlink escape, command blocks, URL/MCP private blocks, tool annotations, redaction, context privacy, tool catalog). Full FastAPI suite **61 passed**. Live endpoints: context/tools 200 authenticated / 401 unauthenticated; `POST /jarvis/safety` with `sudo rm -rf /` → `{level:"block", no_execution:true}`. Upstream `npm test` exit 0 (`upstream-npm-test.log`).
