import test from 'node:test';
import assert from 'node:assert/strict';
import { ConversationEngine } from '../conversation.mjs';
import { speechStatus, transcribeAudio, synthesizeSpeech } from '../speech.mjs';

test('speech adapters report honest provider_not_configured and empty_audio', async () => {
  const st = speechStatus();
  assert.equal(st.stt_available, false);
  assert.equal(st.tts_available, false);
  assert.equal(st.local_models_disabled, true);

  const empty = await transcribeAudio({ path: '/tmp/a.wav', bytes: 44, empty: true });
  assert.equal(empty.ok, false);
  assert.equal(empty.status, 'empty_audio');

  const unconf = await transcribeAudio({ path: '/tmp/a.wav', bytes: 36000, empty: false });
  assert.equal(unconf.ok, false);
  assert.equal(unconf.status, 'speech_provider_not_configured');

  const tts = await synthesizeSpeech({ text: 'Hello' });
  assert.equal(tts.ok, false);
  assert.equal(tts.status, 'speech_provider_not_configured');
});

test('ConversationEngine unifies text, screen OCR, follow-up context, and honest unavailable status', async () => {
  const eng = new ConversationEngine();

  // General question without LLM -> honest PROVIDER_UNAVAILABLE
  const r1 = await eng.process({ text: 'Tell me about quantum computing' });
  assert.equal(r1.state, 'PROVIDER_UNAVAILABLE');
  assert.equal(r1.provider_status, 'provider_not_configured');

  // Screen question with active capture -> OCR-grounded targets + follow-up context
  const r2 = await eng.process({
    text: 'Highlight the error',
    screenSession: {
      capture_id: 'cap-100',
      regions: [
        { region_id: 'ocr-0', region_type: 'error', text: 'Error: connection refused', confidence: 94, normalized_bbox: { x: 0.1, y: 0.2, w: 0.3, h: 0.04 } },
        { region_id: 'ocr-1', region_type: 'warning', text: 'Warning: retrying in 5s', confidence: 90, normalized_bbox: { x: 0.1, y: 0.3, w: 0.3, h: 0.04 } },
      ],
    },
  });
  assert.equal(r2.targets.length, 2);
  assert.equal(r2.action, 'highlight');

  // Follow-up referencing "the second one"
  const r3 = await eng.process({ text: 'What about the second one?' });
  assert.equal(r3.targets.length, 1);
  assert.equal(r3.targets[0].source_region_ids[0], 'ocr-1');
  assert.ok(r3.reply.includes('Warning: retrying in 5s'));

  // History preserves all turns
  assert.equal((await eng.history()).turns.length, 6);
});
