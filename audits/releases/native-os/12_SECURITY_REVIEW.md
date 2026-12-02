# 12 — Security Review

| Control | Verification | Result |
| --- | --- | --- |
| Port `8765` untouched | `ss -tlnp` before/after build & live launch | `127.0.0.1:8765` (`aegis`, PID 1044) unchanged |
| Loopback-only bindings | `ss -tlnp` | `127.0.0.1:8770` (`python`, PID 1043); no `0.0.0.0` or `::` AEGIS listeners |
| No sidecar TCP listener | `ss -tlnp` during live `aegis-desktop` run | `sidecar/desktop TCP listeners: []` (stdio only) |
| No arbitrary shell execution | `native::tests::strict_allowlist_rejects_shell_and_arbitrary_program`, `os.shell` risk=`blocked` | Pass |
| No XTest / `uinput` injection | `os.click` & `os.type` risk=`blocked`, `platform="not-implemented"` | Pass |
| Screen capture consent gate | `native::tests::capture_requires_consent` | Pass |
| Sidecar `ASK` approval gate | `sidecar.test.mjs` (`aegis.memory.context` without `approved: true`) | Rejected with `approval_required`, 0 HTTP calls |
| Secret redaction | `sidecar.test.mjs` + `~/.local/share/aegis/native-audit.jsonl` inspection | No tokens, prompts, or image bytes logged |
| Oversized & malformed JSONL | `aegis-sidecar.mjs` (`MAX_LINE_BYTES = 1_048_576`) + `sidecar.test.mjs` | Ignored / rejected with `protocol_error` |
