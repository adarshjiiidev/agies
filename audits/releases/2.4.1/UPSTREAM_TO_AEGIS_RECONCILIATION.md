# UPSTREAM_TO_AEGIS_RECONCILIATION — af7465f vs AEGIS 2.4.1

## Source comparison (verified with git hashes/diff)
Upstream: `/home/adarshjii/Projects/jarvis-upstream` @ `af7465f849d64f9bfffef4519e50ca0d4670e23e`, **417** tracked files.
Vendored: `/home/adarshjii/Projects/agies/apps/desktop/ui`, **424** tracked files (AEGIS HEAD `a3ee3f08` at start of this phase).
Common paths **407**: identical content **403** (4 also lost executable bits), content differs **4**, mode-only **4**. Only upstream **10** (CI/dev infra). Only vendored **17** (7 from upstream child commit `7b55cf5` + 10 AEGIS additions).
**Finding:** vendored copy is not an older arbitrary fork; it is essentially `af7465f` + child `7b55cf5` root server/showcase files + AEGIS additions. All 23 `showcase/jarvis/*.js`, 59 sidecar `.mjs`, 108 test `.mjs`, 60 Tauri `src-tauri/**`, docs and licenses are **byte-identical** to upstream.

Meaningful differences: 4 HTML files (`showcase/desktop.html`, `showcase/onboarding/index.html`, `showcase/panel/index.html`, `slides/index.html`) + root `index.html` gained AEGIS bridge script tags and one design CSS link; 4 shell scripts lost executable bits. No source logic changed in the vendored Jarvis copy.

## Source comparison matrix (PART D)
| Upstream feature | Upstream path | AEGIS equivalent | Complete? | Visual only? | Missing / required adaptation | Tests |
|---|---|---|---|---|---|---|
| Tauri shell, tray, panel, overlays | `src-tauri/src/main.rs`, `sidecar.rs`, `linux.rs` | AEGIS Tauri v2 scaffold `apps/aegis-2.4.0-rc1/apps/desktop/src-tauri` (build.rs/icon/CSP) | Partial | Partly | No tray/global-hotkey/pump loops; AEGIS uses Quickshell overlay + systemd service; no permissive `csp:null`/no-capabilities posture copied | cargo check/build, tauri build (previous phase) |
| Conversation/agent loop | `sidekick.mjs::prompt/enqueue`, `agentstream.mjs` | FastAPI orchestrator + incoming client-side engines; cloud gateway adapter disabled | Partial | No | No upstream gg-agent loop imported; AEGIS authority owns tasks/approvals; cloud call disabled until eligibility | FastAPI 61, incoming 20 |
| Tool registry | `tools.mjs` (~30 tools) | `describe_tools()` from FastAPI OpenAPI + governed `/api/v1/*` | Discovery only | No | Execution remains in FastAPI routes with capability/approval; no computer-control tools | governance tests |
| Safety | `safety.mjs` | `apps/api/jarvis_governance.py` | Core subset | No | No native hands/click/key tools; no Windows/macOS permission prompts | 9 governance tests + live 403/200 |
| Second brain | `secondbrain.mjs`, `store.mjs`, `brain.mjs`, `sync.mjs` | FastAPI MemoryStore + SafeFS + AuditLog; context builder counts only | Partial | No | No independent `memory.json`/sync imported; preserve governed memory ownership | memory lifecycle tests |
| Voice/hold-to-talk/TTS | `voice.rs`, `voice/main.swift`, `voice-win`, `speaker.mjs`, `live.mjs` | Not imported; honest disabled UI state | Not implemented | UI only | Requires mic/OS permissions + provider consent; cloud-only policy | manual verification required |
| Screen perception/control | `shot.swift`, `capture.rs`, `linux.rs`, `hands*` | AEGIS screen workspace + redaction; no OS capture imported | Partial | Partly | Explicit capture/consent; no physical control on Linux | manual verification required |
| MCP | `mcp.mjs` | `classify_mcp_server()` only (block/ask) | Classification only | No | No MCP client installed; connections require AEGIS-admin review + loopback | governance test |
| Providers/Gemini | `providers.mjs`, `gemini.mjs`, `live.mjs` | Cloud AI Gateway + eligibility gate (disabled) | Adapter only | No | No live provider; no key used; modes documented in license report | adapter tests |
| Settings | `panel.js` + `DEFAULTS` | AEGIS diagnostics + adapter routes | Partial | Partly | No full settings schema imported; no key storage in frontend | route tests |

## Architecture for faithful adaptation (PART E)
Single FastAPI authority for identity, memory, permission, approval, execution leases, cancellation, provider consent, policy and audit. Upstream sidecar is **not spawned**; no second AEGIS authority. New `jarvis_governance.py` is additive and read/classify-only. Upstream second-brain discipline mapped to AEGIS SafeFS registered roots and governed memory; raw evidence read-only.

## Changes actually made
- New `apps/api/jarvis_governance.py` + 9 tests; additive adapter routes; upstream test log archived; 8 audit reports.
- **Not** imported: sidecar runtime, native helpers, model runtimes, permissive CSP, broad Tauri IPC, any API key.

## Honest gaps
Voice, physical computer control, real MiroFish/OASIS, real cloud provider, full per-panel mutation aliasing and physical overlay click-through remain unimplemented/disabled/manual — no fabricated success.
