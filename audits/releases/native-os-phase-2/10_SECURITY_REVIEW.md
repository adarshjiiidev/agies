# 10 — Security Review (Phase II)

| Boundary | Enforcement | Verification |
| --- | --- | --- |
| Protected port `8765` | Never stopped, bound, or reconfigured | `ss -tlnp`: PID 1044 (`aegis`) unchanged |
| Loopback-only bindings | `127.0.0.1:8770` only; no sidecar/MCP TCP listeners | `ss -tlnp` during live service run |
| Microphone privacy | Explicit `consent: true` required; no background capture; `0700` temp dir; no raw audio in logs | `audio::tests::capture_requires_consent`, `audit_native` |
| Screen capture privacy | Explicit `consent: true` required; `0700`/`0600` temp dir; `redact_secrets` on OCR; no image bytes in logs | `portal::tests::portal_capture_requires_consent`, `redacts_api_keys_tokens_and_pem` |
| Wayland input safety | `os.click`, `os.type`, `os.shell` blocked; no `uinput`/`ydotool`/XTest | `hyprland::tests::input_injection_is_explicitly_unsupported` |
| MCP isolation | Default-off (`new McpSupervisor([])`), absolute non-wildcard executable allowlist, sanitized env (no `SECRET`/`TOKEN`/`KEY`/`PASSWORD`), tool allowlist, `approved: true` gate, `untrusted: true` output | `mcp.test.mjs` |
