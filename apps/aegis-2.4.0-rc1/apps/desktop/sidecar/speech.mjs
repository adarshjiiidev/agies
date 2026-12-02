// Provider-neutral STT & TTS adapter interfaces for AEGIS.
// Local STT/TTS models are disabled by policy. Never fabricates transcripts or audio.

export function speechStatus() {
  return {
    stt_available: false,
    stt_status: 'speech_provider_not_configured',
    tts_available: false,
    tts_status: 'speech_provider_not_configured',
    supported_formats: ['wav-pcm16-16khz'],
    local_models_disabled: true,
  };
}

export async function transcribeAudio({ path, bytes = 0, empty = false } = {}) {
  if (!path || empty || bytes <= 44) {
    return {
      ok: false,
      status: 'empty_audio',
      transcript: '',
      error: 'No speech detected (empty or silent recording).',
    };
  }
  return {
    ok: false,
    status: 'speech_provider_not_configured',
    transcript: '',
    error: 'Speech recognition provider not configured (local STT disabled by policy).',
  };
}

export async function synthesizeSpeech({ text = '' } = {}) {
  if (!String(text).trim()) {
    return { ok: false, status: 'empty_text', audio_path: '' };
  }
  return {
    ok: false,
    status: 'speech_provider_not_configured',
    audio_path: '',
    error: 'Speech synthesis provider not configured.',
  };
}
