# 21 — Final Capability Matrix

| # | Capability | Classification | Evidence |
| --- | --- | --- | --- |
| 1 | Repository consolidation | `PASS_AUTOMATED_TESTED` | All 10 prior branches verified ancestors (`behind_total=0`) |
| 2 | Native companion | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active (PID 94549, sidecar PID 94587) |
| 3 | Alt+Space | `PASS_AUTOMATED_TESTED` | Hyprland `modmask: 8` + `--ctl toggle`; physical keypress `MANUAL_VERIFICATION_REQUIRED` |
| 4 | Push-to-talk | `PASS_AUTOMATED_TESTED` | Hyprland `modmask: 12` + `--ctl ptt-start`/`ptt-stop`; physical keypress `MANUAL_VERIFICATION_REQUIRED` |
| 5 | Microphone capture | `PASS_PHYSICALLY_VERIFIED` | PipeWire `pw-record` + RMS metering |
| 6 | Speech recognition | `NOT_CONFIGURED` | `speech_provider_not_configured` |
| 7 | Spoken responses | `NOT_CONFIGURED` | `speech_provider_not_configured` |
| 8 | Unified conversation | `PASS_AUTOMATED_TESTED` | `ConversationEngine` (`conversation.test.mjs`, `second_brain.test.mjs`) |
| 9 | Persistent chat sessions | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `/api/v1/chat/message` created & reused `session_id` |
| 10 | Real LLM routing | `NOT_CONFIGURED` | `provider_not_configured` (no key configured; Gemini disabled by policy) |
| 11 | Provider setup | `PASS_AUTOMATED_TESTED` | `providers.list`/`upsert`/`health` wired in popup Settings & sidecar |
| 12 | SecretStore | `PASS_AUTOMATED_TESTED` | `POST /api/v1/providers/{id}/secret` wired via masked input |
| 13 | External consent | `PASS_AUTOMATED_TESTED` | `external_consent` & `local_only=true` default enforced |
| 14 | Semantic screen vision | `NOT_CONFIGURED` | `provider_not_configured` |
| 15 | OCR | `PASS_PHYSICALLY_VERIFIED` | Live `eDP-1` `1920x1080` + `383` Tesseract TSV tokens |
| 16 | Screen highlights | `PASS_AUTOMATED_TESTED` | `HighlightLayer.qml` mapped in `hyprctl layers -j`; click-through `MANUAL_VERIFICATION_REQUIRED` |
| 17 | Coordinate grounding | `PASS_AUTOMATED_TESTED` | `screen_intel::tests` |
| 18 | Personal profile | `PASS_AUTOMATED_TESTED` | `Memory` tab + `SecondBrainAdapter` |
| 19 | Memory capture | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `POST /api/v1/memory` -> `200 OK` after FTS repair |
| 20 | Memory approval | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `POST /api/v1/memory/{id}/review` (`approve`) + popup buttons |
| 21 | Memory search | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `GET /api/v1/memory` |
| 22 | Memory context retrieval | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `GET /api/v1/memory/context` (`trusted count: 1`) |
| 23 | Memory correction | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `correct` decision |
| 24 | Memory deletion | `PASS_PHYSICALLY_VERIFIED` | Live `8770` `DELETE /api/v1/memory/{id}` |
| 25 | Live database migration | `PASS_PHYSICALLY_VERIFIED` | `004_repair_memories_fts.sql` + `repair-live-memory-fts.py` (`integrity=ok`) |
| 26 | Desktop awareness | `PASS_PHYSICALLY_VERIFIED` | Live `hyprctl` + XDG `.desktop` discovery |
| 27 | App and workspace operations | `PASS_AUTOMATED_TESTED` | `hyprland.rs` + `native.rs` (`os.click`/`os.type` `BLOCKED_BY_POLICY`) |
| 28 | File intelligence | `PASS_AUTOMATED_TESTED` | `SafeFS` + project indexing |
| 29 | Code intelligence | `PASS_AUTOMATED_TESTED` | Software Forge & code tests |
| 30 | Research | `PASS_AUTOMATED_TESTED` | Research & World Observatory provenance |
| 31 | Learning | `PASS_AUTOMATED_TESTED` | Learning module (`learning_r.py`) |
| 32 | Engineering | `PASS_AUTOMATED_TESTED` | Engineering workspace + Software Forge |
| 33 | Robotics simulation | `PASS_AUTOMATED_TESTED` | `SIMULATED_ONLY_NOT_PHYSICAL` |
| 34 | Omniswarm | `PASS_AUTOMATED_TESTED` | 120 agents / 0 idle workers (`GET /api/v1/agents` `200 OK`) |
| 35 | MCP | `PASS_AUTOMATED_TESTED` | `McpSupervisor` (`mcp.test.mjs`), default-off |
| 36 | Tools and skills | `PASS_AUTOMATED_TESTED` | `aegis-sidecar.mjs` + `aegisEngine.test.ts` |
| 37 | Notifications | `PASS_IMPLEMENTED` | `native::notify` (`notify-send`) |
| 38 | Tasks and reminders | `PASS_AUTOMATED_TESTED` | FastAPI `/api/v1/tasks` |
| 39 | Governance | `PASS_PHYSICALLY_VERIFIED` | Single FastAPI authority (`8770`), `8765` untouched |
| 40 | Public GitHub security | `PASS_AUTOMATED_TESTED` | Zero secrets/DBs in git history or tracked files |
| 41 | Installation | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active (PID 94549) |
| 42 | Resource usage | `PASS_PHYSICALLY_VERIFIED` | `323.8 MiB` cgroup total, `0` idle workers |
| 43 | Rollback | `PASS_AUTOMATED_TESTED` | `scripts/aegis-native-os-rollback.sh` + SQLite online backups |
