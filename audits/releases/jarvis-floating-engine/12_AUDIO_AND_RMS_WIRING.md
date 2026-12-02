# 12 — Audio & RMS Presence Wiring

## 1. Real Audio RMS Loop
- `spawn_audio_rms_emitter` samples `audio::measure_wav_tail_rms(&path)` every 120ms while `AudioState.recording` is true.
- Updates `PresenceManager::set_presence(SidekickPresence::Listening, Some(rms))` and emits `"presence-state"` and `"audio-level"`.
- On `audio_stop_capture` or `interrupt`, resets presence to `SidekickPresence::Idle` with `rms = 0.0`.
- `SidekickPresence.qml` binds outer halo and inner orb ring diameters directly to `spScope.rmsLevel`.
- Note: External STT/TTS providers remain `NOT_CONFIGURED` (`speech adapters report honest provider_not_configured and empty_audio`).
