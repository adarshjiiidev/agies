# JARVIS_VOICE_AND_SCREEN_PIPELINE — upstream af7465f (source-verified)

## Voice
- **Shortcuts:** `src-tauri/src/voice.rs::init_hotkeys/set_hotkey/set_esc`; default talk `Ctrl+Alt+S`, list `Ctrl+Alt+A`; macOS CGEvent flags, Windows `GetAsyncKeyState`, X11 `query_pointer`; **Wayland has no global key watching** → user binds `jarvis --talk/--summon/--ask/--list/--panel` (`platform.mjs::hasHotkeys`).
- **Capture:** macOS `voice/main.swift` AVAudioEngine (1024-frame tap, AutoGain up to 10×, OutputMute while listening, device-change restart); Windows/Linux `voice-win/src/audio.rs` cpal (WASAPI/ALSA/PipeWire) resampling to 16 kHz mono + RMS level; device errors `missing|busy|blocked|lost|failed`.
- **STT:** macOS SpeechAnalyzer (26+) / SFSpeech with on-device preference and wake hints; Windows/Linux Parakeet TDT 0.6B v3 int8 ONNX (`parakeet-rs`, ~670 MB model with pinned SHA-256, **not downloaded by us**). Phases `Idle/Wake/Armed/Holding/HandsFree/Finishing`; max 60 s, tail 0.3 s, stale-end 4 s.
- **Transcript:** helper emits `partial`/`final` (+ optional circled `area`) → `voice.rs::handle_voice` → sidecar `onVoice` → `onSpoken` → `enqueue`. Wake phrase stripped locally; wake audio never leaves device.
- **TTS:** Fish Audio WebSocket/MessagePack, Gemini Interactions SSE (24 kHz, 3 in-flight, ordered PCM), VoiceStudio loopback `ws://127.0.0.1:3900/ws/tts`; retry only to cheaper model, never paid fallback; `voice-out.js` schedules PCM with lead 0.12 s, `stop()` ramps to 0 in 40 ms.
- **Live:** `live.mjs` Gemini Live v1alpha native audio (`AUDIO` modality, input/output transcription, sliding-window compression, resumption handle, VAD), `livebrain.mjs` tool declarations incl. NON_BLOCKING slow tools, `livecall.mjs` local cut-in (RMS 0.04/150 ms), temp circled image always removed.
- Stop/interrupt: Esc → `live_hangup` / `listen_cancel` / `menu:stop` + `voiceOut.stop()`; Esc hotkey registered only while active.

## Screen perception
- macOS ScreenCaptureKit excluding Jarvis; `screencapture -i -s` region; `ink.swift` draws pen marks into temp PNG then deletes it.
- Windows GDI BitBlt/PrintWindow + WDA_EXCLUDEFROMCAPTURE; virtual-screen region picker.
- Linux X11 GDK root pixbuf; Wayland `xdg-desktop-portal` Screenshot `interactive:false`, 60 s timeout, portal copy deleted; 1568 px cap; **no region snap / hands helper on Linux**.
- Sidecar `take_screenshot` writes `sidekick-<ts>.jpg` in temp, `imageBlock()` base64-encodes **and deletes**; area snap `finally` unlinks. Screenshot text + image enter model context; temp paths/coordinate maps stay local.

## Computer control (source-verified)
`act_in_app` steps: focus/click/set/press_button/click_text/fill/choose/scroll/key/click_at/type/wait. macOS Swift hands helper (AXUIElement + CGEvent), Windows hands-win (UIA + OCR + SendInput). Safety gates: `allowActions()` required, `checkWrite`/`classifyCommand` verdicts, `HANDS_OFF` app lists, front-app recheck before each step, risky-label confirmation, typed-text verification before Return, `typedAddress()` rewrites browser-bar typing into the `open` tool. Cursor borrowing waits for 1 s idle (max 8 s), returns focus afterwards. **No Linux computer control.**

## AEGIS status this phase
We did **not** import mic capture, Parakeet, CGEvent/SendInput/UInput, portal screenshot or TTS providers (hardware/OS permission/security boundary; cloud-only policy). These interactions remain **disabled / manual-verification** in AEGIS with honest states; the upstream design is documented here as the functional reference. The governed safety classifier and redacted context are the safe, testable subset actually implemented.
