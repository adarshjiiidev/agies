# 32 — Final Acceptance Capability Matrix

| # | Capability | Classification | Notes |
| --- | --- | --- | --- |
| 1 | Native companion | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active (PID 55006, sidecar PID 55042) |
| 2 | Alt+Space | `PASS_AUTOMATED_TESTED` | Registered in `hyprctl binds -j` (`modmask: 8`), `--ctl toggle` tested; physical keypress `MANUAL_VERIFICATION_REQUIRED` |
| 3 | Push-to-talk | `PASS_AUTOMATED_TESTED` | `Ctrl+Alt+Space` (`modmask: 12`) in `hyprctl binds -j`, `--ctl ptt-start`/`ptt-stop` recorded `35,488` B WAV |
| 4 | Voice recognition | `NOT_CONFIGURED` | `speech_provider_not_configured` (local STT disabled) |
| 5 | Spoken responses | `NOT_CONFIGURED` | `speech_provider_not_configured` (`pw-play` & interrupt tested; no TTS provider) |
| 6 | Unified conversation | `PASS_AUTOMATED_TESTED` | `ConversationEngine` (`conversation.test.mjs`, `second_brain.test.mjs`) |
| 7 | Natural-language reasoning | `NOT_CONFIGURED` | `provider_not_configured` (Gemini disabled by eligibility policy) |
| 8 | Semantic screen vision | `NOT_CONFIGURED` | `provider_not_configured` |
| 9 | OCR | `PASS_PHYSICALLY_VERIFIED` | Live `eDP-1` `1920x1080` + `383` Tesseract TSV tokens |
| 10 | Visual highlighting | `PASS_AUTOMATED_TESTED` | `screen_intel.rs` + `HighlightLayer.qml` mapped in `hyprctl layers -j`; click-through `MANUAL_VERIFICATION_REQUIRED` |
| 11 | Desktop awareness | `PASS_PHYSICALLY_VERIFIED` | Live `hyprctl` window/workspace/monitor + XDG `.desktop` discovery |
| 12 | Window/workspace operations | `PASS_AUTOMATED_TESTED` | `hyprland.rs` + `native.rs` (`os.click`/`os.type` `BLOCKED_BY_POLICY`) |
| 13 | File intelligence | `PASS_AUTOMATED_TESTED` | `SafeFS` + project indexing (`aegisEngine.test.ts`, `pytest`) |
| 14 | Code intelligence | `PASS_AUTOMATED_TESTED` | Software Forge & code tests (`aegisEngine.test.ts`, `pytest`) |
| 15 | Research | `PASS_AUTOMATED_TESTED` | Research & World Observatory provenance (`aegisEngine.test.ts`); AI synthesis `NOT_CONFIGURED` |
| 16 | Learning | `PASS_AUTOMATED_TESTED` | Learning module (`learning_r.py`, `aegisEngine.test.ts`) |
| 17 | Engineering | `PASS_AUTOMATED_TESTED` | Engineering workspace + Software Forge (`aegisEngine.test.ts`) |
| 18 | Robotics simulation | `PASS_AUTOMATED_TESTED` | `SIMULATED_ONLY_NOT_PHYSICAL` (`aegisEngine.test.ts`) |
| 19 | Omniswarm | `PASS_AUTOMATED_TESTED` | 120 defined agents / 0 idle workers (`GET /api/v1/agents` 200 OK, `pytest`) |
| 20 | MCP and skills | `PASS_AUTOMATED_TESTED` | `McpSupervisor` (`mcp.test.mjs`), default-off |
| 21 | Personal profile | `PASS_AUTOMATED_TESTED` | `SecondBrainAdapter` + `Memory` tab (`second_brain.test.mjs`) |
| 22 | Persistent memory | `PARTIAL` | `pytest` passes; live `GET /api/v1/memory` 200 OK, live `POST /api/v1/memory` 500 (`memories_fts` missing `mid` in `.aegis/aegis.db`) |
| 23 | Memory retrieval | `PASS_AUTOMATED_TESTED` | `SecondBrainAdapter.search` + live `GET /api/v1/memory` 200 OK |
| 24 | User correction/deletion | `PASS_AUTOMATED_TESTED` | `SecondBrainAdapter.correct` & `forget` (`second_brain.test.mjs`, `pytest`) |
| 25 | Notifications | `PASS_IMPLEMENTED` | `native::notify` (`notify-send`) |
| 26 | Tasks and reminders | `PASS_AUTOMATED_TESTED` | FastAPI `/api/v1/tasks` (`aegis.tasks.create`) |
| 27 | Governance | `PASS_PHYSICALLY_VERIFIED` | FastAPI single authority (`8770`), `SAFE/ASK/BLOCK` |
| 28 | Security | `PASS_PHYSICALLY_VERIFIED` | `8765` & `8770` untouched, `0600` socket/token, zero TCP sidecar listeners |
| 29 | Installation | `PASS_PHYSICALLY_VERIFIED` | `aegis-native-companion.service` active (PID 55006) |
| 30 | Resource use | `PASS_PHYSICALLY_VERIFIED` | `361.5 MiB` cgroup total, `0` idle workers |
| 31 | Rollback | `PASS_AUTOMATED_TESTED` | `scripts/aegis-native-os-rollback.sh` + backups |
