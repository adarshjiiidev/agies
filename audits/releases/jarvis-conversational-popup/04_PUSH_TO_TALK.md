# 04 — Push-to-Talk & Real PipeWire Metering

- **Hyprland Bindings (`~/.config/hypr/user.lua`):**
  - `ALT + space` (`modmask: 8`): `aegis-native-companion --ctl toggle`
  - `CTRL + ALT + space` key-down (`modmask: 12, release: false`): `aegis-native-companion --ctl ptt-start`
  - `CTRL + ALT + space` key-release (`modmask: 12, release: true`): `aegis-native-companion --ctl ptt-stop`
- **Popup Mic Button:** Press-and-hold `onPointerDown` -> `audio_start_capture` / `onPointerUp` -> `audio_stop_capture`.
- **Real Audio Level (`audio.rs`):** `measure_wav_tail_rms` computes normalized RMS (`0.0..=1.0`) from the active 16-bit PCM WAV tail every `120 ms` and emits `audio-level` events; no fake waveforms.
- **Interrupt:** `--ctl interrupt` and popup `Stop` button stop `pw-play`, cancel active recording, cancel screen analysis, and emit `conversation-interrupted`.
