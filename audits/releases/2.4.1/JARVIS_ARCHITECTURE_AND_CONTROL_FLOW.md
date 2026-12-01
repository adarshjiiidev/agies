# JARVIS_ARCHITECTURE_AND_CONTROL_FLOW — upstream af7465f

## Startup → lifecycle (real code)
1. `src-tauri/src/main.rs::main()` calls `linux::init()` first on Linux (forces `GDK_BACKEND=x11`; XWayland required for window placement).
2. Tauri builder registers `tauri-plugin-single-instance` first, `tauri-plugin-dialog`, seven managed states (`Sidecar`, `Roster`, `Voice`, `TalkChord`, `HighlightChord`, `VoiceModel`, `PermGuide`), 20 `#[tauri::command]` handlers, `on_menu_event`, `setup`.
3. `setup()` builds the tray icon (`tray_image()` 12×12 LED grid, fallback menu "Starting Jarvis…"), calls `init_hotkeys()` (default talk `Ctrl+Alt+S`, list `Ctrl+Alt+A`), `build_overlays()`, starts `pump_cursor()` (8 ms), `watch_screens()` (3 s), macOS `snapshot::watch_screenshots()` (100 ms) and `fullscreen::watch()` (500 ms), then `spawn_sidecar()`.
4. `sidecar.rs::spawn_sidecar()` resolves Node (`JARVIS_NODE` env → bundled `jarvis-node` → PATH), spawns `sidecar/sidekick.mjs`, pipes stdin/stdout, reads JSON lines on stdout → `handle_sidecar()` (25 message arms). Missing node/script → fallback menu. Crash backoff `[1,3,10]s`, max 3 restarts in 300 s, generation guard.
5. Sidecar startup (`sidekick.mjs:3077–3219`) sends `menu`, `overlays`, keybinds, login_item status, voice config, catalog refresh; voice helper emits `ready` → shell `voice_ready`.
6. Shutdown: `quit` menu or sidecar `quit` → `app.exit(0)`; `RunEvent::Exit/ExitRequested` sets `sidecar::QUITTING=true`; sidecar stdin-close handler (`sidekick.mjs:3065–3073`) calls `syncSession()`, `liveCall.hangUp`, `agents.stopAll()`, `mcp.dispose()`, `closeSpare()`, `flushWrites()` with 3 s timeout; macOS abnormal death kills child process group (`end_orphans`).

## Conversation / agent loop (real control flow from source)
```
shell stdin JSON lines ─▶ sidekick dispatcher (2974–3064)
   typed: typeToAsk → enqueue | voice: onVoice/onSpoken → enqueue
   area snap, menu, reminders (`remindTick`), jobs (`jobTick`), agent news
        ▼
 enqueue(text,opts) (1069) — serialised on `running`; interrupt aborts prior turn
        ▼
 prompt() (1450–1672)
  1 routeForTurn() (617–653): chitchat/system exempt; named model, heavy job, sticky; fallback chain/limits
  2 readyAgent() → makeAgent() (1019): Agent (gg-agent API) | ClaudeCodeAgent; system()=stablePrompt+lite/secondBrainBlock;
    transformContext=fitContext → withLive(<live-state>) → touchFacts; maxTurns 24 (Lite 6)
  3 user content = [timestamp] text + on-screen notes + news + handoff + image (if any)
  4 controller=AbortController; stallWatch(120 s)
  5 for await (e of agentEvents(agent.prompt(content))):
      text_delta → ReplyStream/EchoFilter/ThoughtFilter → ui()
      thinking/toolcall deltas → UI cues + 1 s beat timer
      tool_call_start/end → anim, activity, redacted logs, loopguard counters, usage
      tool execution lives in gg-agent / Claude MCP bridge / Gemini Live respond / Codex MCP relay
      tool results injected into next model call; agent.getMessages() persisted
  6 turn_end → settle trail, speech flush, usage (in/cacheRead/cacheWrite/out)
  7 done/error UI, logUsage, shouldLearn → brain.mjs memory/skill side passes, syncSession()
  8 catch: limitFrom(err) → limits.mark → retryNext (≤2) → enqueue with handoff note; abort → quiet stop
```
Cancellation is one `AbortController` reaching agent signals, tool `ctx.signal`, Claude `q.interrupt()`, Codex child SIGTERM/SIGKILL, drawing waits and pending yes/no bubbles. `Retry with bounded exponential backoff` exists only in shell sidecar spawning + voice retries; model retries are bounded at 2 with cooldowns (`limits.mjs`).

## Live computer context (what enters model context)
- `briefNote`, `frontWithin()`/`whereNow()` (active app/window title), `focusLine()` (focus coach), `crewLine()` (agents), `connections`, `ALLOWED`/`skipAllow` state, voice mode, date/time via `stampNow()`, `<live-state>` memory (commitments, 40 facts, agents, skills, jobs).
- **Local only:** mic levels, wake audio, permission state, screenshot temp paths/coordinate maps, safety verdicts, HANDS_OFF lists, settings/keys, logs.

## Screen perception / computer control
- macOS: ScreenCaptureKit (`shared/shot.swift`) excluding Jarvis; `screencapture -i -s` region; Swift `hands/main.swift` AX UI + CGEvent + `HANDS_OFF` by bundle id; `act` steps require `allowActions()` + risky-label confirmation before Enter-equivalent actions; typed-text verification before Return.
- Windows: GDI BitBlt/PrintWindow, UIA + OCR, `WDA_EXCLUDEFROMCAPTURE`, `hands_off` by exe; virtual-screen region picker.
- Linux: GDK root pixbuf (X11) or xdg-desktop-portal Screenshot (Wayland, interactive=false), 1568 px cap, overlays faded 150 ms, portal file deleted; **no hands helper** → no region snap / clicking on Linux.

## Voice pipeline (summary; detail in JARVIS_VOICE_AND_SCREEN_PIPELINE.md)
Talk chord via global-hotkey (macOS CGEvent flags / Windows GetAsyncKeyState / X11 query_pointer; **Wayland has no global key watching**, user binds `jarvis --*`) → helper (`voice/main.swift` macOS SpeechAnalyzer/SFSpeech; `voice-win` Parakeet ONNX) → `voice_state`/`partial`/`final` → sidecar `onSpoken` → `enqueue`; TTS Fish/Gemini/VoiceStudio streaming PCM to `voice-out.js`; Live mode Gemini Live v1alpha native audio + tool calling + barge-in.

## Second brain
`secondbrain.mjs`: root + 6 locations (`_raw` read-only evidence, `_context` wiki memory, `_research`, `projects`, `.agents/skills`); `AGENTS.md`/`CLAUDE.md` rules (6000 chars) injected into system prompt via `secondBrainBlock`; atomically written `memory.json` (facts/commitments) + sessions (60, screenshots replaced by `SHOT`); encrypted cross-device sync of commitments/facts only; skills with redaction and install confirmation.
