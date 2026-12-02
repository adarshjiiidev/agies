# 04 — Supervised JSON-Lines IPC Protocol

- **Transport:** Line-delimited JSON over `stdin` / `stdout` between Rust (`sidecar.rs`) and Node (`aegis-sidecar.mjs`). `stderr` is reserved for redacted diagnostics.
- **Rust Allowlist (`sidecar_call` in `main.rs`):** Only `"health"`, `"tools/list"`, `"tools/call"`, `"context"`, and `"cancel"` are forwarded from Tauri IPC to the sidecar.
- **Message Framing & Limits:**
  - `REQUEST_TIMEOUT`: `30s` enforced in both `sidecar.rs` and `aegis-sidecar.mjs`.
  - `MAX_LINE_BYTES`: `1_048_576` (1 MiB) enforced in `aegis-sidecar.mjs`; oversized lines emit `{"event":"protocol_error","error":"oversized_message"}` and drop until newline.
  - Malformed JSON lines are logged as redacted warnings and ignored without crashing.
  - Duplicate in-flight request IDs (`inflightIds`) return `{"ok":false,"error":"duplicate_request_id"}`.
- **Observed Events & Envelopes:**
  - Startup: `{"event":"ready","version":"2.4.1","protocol":"jsonl-stdio","no_tcp_listener":true,"single_authority":"fastapi"}`
  - Request: `{"type":"request","id":"r-...","correlation_id":"...","method":"...","params":{...}}`
  - Response: `{"type":"response","id":"...","correlation_id":"...","ok":true|false,"result":...,"error":...}`
  - Tool lifecycle: `tool_start`, `tool_end` with `correlation_id` and `"content_logged":false`
  - Cancellation: `{"type":"cancel","id":"..."}` / `method:"cancel"` aborts the active `AbortController`
  - Shutdown: `{"type":"shutdown"}` aborts in-flight controllers and exits `0`
