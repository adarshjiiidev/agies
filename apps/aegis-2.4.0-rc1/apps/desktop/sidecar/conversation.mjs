// Unified Conversation Engine for AEGIS Jarvis Popup.
// Typed input, voice transcripts, and screen-aware requests all flow through here.
// Never fabricates AI answers when provider_not_configured.

import { analyzeScreenWithOcrFallback, routeScreenCommand } from './screen_vision.mjs';

const MAX_TURNS = 40;

export class ConversationEngine {
  constructor(secondBrain = null) {
    this.secondBrain = secondBrain;
    this.turns = [];
    this.screenContext = null; // { capture_id, captured_at_ms, regions, last_targets }
  }

  clear() {
    this.turns = [];
    this.screenContext = null;
    return { ok: true, turns: 0 };
  }

  history() {
    return { ok: true, turns: [...this.turns], has_screen_context: Boolean(this.screenContext) };
  }

  _pushTurn(role, text, extra = {}) {
    const turn = {
      id: `turn-${Date.now()}-${this.turns.length + 1}`,
      at: Date.now(),
      role,
      text: String(text || '').slice(0, 4000),
      ...extra,
    };
    this.turns.push(turn);
    if (this.turns.length > MAX_TURNS) this.turns.shift();
    return turn;
  }

  async process({ text, source = 'text', screenSession = null, audioReady = false, providerState = 'provider_not_configured' }) {
    const input = String(text || '').trim();
    if (!input) {
      return { ok: false, state: 'ERROR', error: 'empty_input' };
    }

    if (screenSession && screenSession.capture_id) {
      this.screenContext = {
        capture_id: screenSession.capture_id,
        captured_at_ms: screenSession.captured_at_ms || Date.now(),
        regions: Array.isArray(screenSession.regions) ? screenSession.regions : [],
        last_targets: Array.isArray(screenSession.highlights) ? screenSession.highlights : [],
      };
    }

    this._pushTurn('user', input, { source });

    const low = input.toLowerCase();

    // Handle "second one" / "highlight that" follow-ups using active screenContext
    if ((low.includes('second one') || low.includes('highlight that') || low.includes('point to it')) && this.screenContext) {
      const targets = this.screenContext.last_targets || [];
      const chosen = low.includes('second') ? targets[1] : targets[0];
      if (chosen) {
        const reply = `Referencing ${chosen.label} from capture ${this.screenContext.capture_id}: "${chosen.evidence}". (${chosen.uncertainty})`;
        const turn = this._pushTurn('assistant', reply, {
          state: 'IDLE',
          capture_id: this.screenContext.capture_id,
          targets: [chosen],
          provider_status: providerState,
        });
        return { ok: true, state: 'IDLE', reply, turn, targets: [chosen], action: 'highlight', provider_status: providerState };
      }
    }

    // Memory & Second-Brain commands (governed via FastAPI /api/v1/memory)
    if (this.secondBrain) {
      const remMatch = input.match(/^(?:remember(?:\s+this)?(?:\s+preference|\s+fact|\s+decision)?\s*[:,-]?\s+)(.+)$/i);
      if (remMatch && remMatch[1]) {
        try {
          const saved = await this.secondBrain.remember({ content: remMatch[1], kind: low.includes('decision') ? 'fact' : 'preference' });
          const reply = `Saved to governed AEGIS memory (${saved?.id || 'recorded'}): "${remMatch[1].trim()}"`;
          const turn = this._pushTurn('assistant', reply, { state: 'IDLE', memory_id: saved?.id });
          return { ok: true, state: 'IDLE', reply, turn, targets: [], action: 'memory_saved', provider_status: providerState };
        } catch (e) {
          const reply = `Could not save memory: ${String(e?.message || e)}`;
          const turn = this._pushTurn('assistant', reply, { state: 'ERROR' });
          return { ok: false, state: 'ERROR', reply, turn, targets: [], provider_status: providerState };
        }
      }
      const forgetMatch = input.match(/^(?:forget|delete\s+memory)\s+([a-zA-Z0-9_-]{4,64})$/i);
      if (forgetMatch && forgetMatch[1]) {
        try {
          await this.secondBrain.forget(forgetMatch[1]);
          const reply = `Deleted memory ${forgetMatch[1]} from governed AEGIS storage.`;
          const turn = this._pushTurn('assistant', reply, { state: 'IDLE' });
          return { ok: true, state: 'IDLE', reply, turn, targets: [], provider_status: providerState };
        } catch (e) {
          const reply = `Could not delete memory: ${String(e?.message || e)}`;
          const turn = this._pushTurn('assistant', reply, { state: 'ERROR' });
          return { ok: false, state: 'ERROR', reply, turn, targets: [], provider_status: providerState };
        }
      }
      if (low.includes('what do you remember') || low.includes('what do you know about')) {
        try {
          const q = low.includes('about me') ? '' : input.replace(/.*what do you (?:remember|know) about\s*/i, '').replace(/\?+$/, '').trim();
          const res = await this.secondBrain.search(q, true, 10);
          const mems = Array.isArray(res?.memories) ? res.memories : [];
          const reply = mems.length
            ? `Retrieved ${mems.length} governed memory item(s):\n` + mems.map((m) => `• [${m.id}] (${m.kind}) ${m.content}`).join('\n')
            : 'No matching memories found in governed AEGIS storage.';
          const turn = this._pushTurn('assistant', reply, { state: 'IDLE' });
          return { ok: true, state: 'IDLE', reply, turn, targets: [], provider_status: providerState };
        } catch (e) {
          const reply = `Memory retrieval error: ${String(e?.message || e)}`;
          const turn = this._pushTurn('assistant', reply, { state: 'ERROR' });
          return { ok: false, state: 'ERROR', reply, turn, targets: [], provider_status: providerState };
        }
      }
      if (low.includes('what projects') || low.includes('list projects')) {
        try {
          const res = await this.secondBrain.projects();
          const projs = Array.isArray(res?.projects) ? res.projects : [];
          const reply = projs.length
            ? `AEGIS governed projects (${projs.length}): ` + projs.map((p) => `${p.name || p.id}`).join(', ')
            : 'No projects registered in FastAPI authority.';
          const turn = this._pushTurn('assistant', reply, { state: 'IDLE' });
          return { ok: true, state: 'IDLE', reply, turn, targets: [], provider_status: providerState };
        } catch (e) {
          const reply = `Project lookup error: ${String(e?.message || e)}`;
          const turn = this._pushTurn('assistant', reply, { state: 'ERROR' });
          return { ok: false, state: 'ERROR', reply, turn, targets: [], provider_status: providerState };
        }
      }
    }

    // Audio / mic readiness query
    if (low.includes('can you hear me') || low.includes('microphone')) {
      const reply = audioReady
        ? 'PipeWire microphone capture is available, but speech-to-text is not configured (speech_provider_not_configured).'
        : 'Microphone is inactive or unavailable; speech-to-text is not configured.';
      const turn = this._pushTurn('assistant', reply, { state: 'PROVIDER_UNAVAILABLE', provider_status: providerState });
      return { ok: true, state: 'PROVIDER_UNAVAILABLE', reply, turn, targets: [], provider_status: providerState };
    }

    // Screen-aware intents
    const isScreenIntent = low.includes('screen') || low.includes('looking at') || low.includes('error')
      || low.includes('find ') || low.includes('highlight') || low.includes('clear')
      || low.includes('summarize') || low.includes('setting') || low.includes('button');

    if (isScreenIntent) {
      const route = routeScreenCommand(input);
      if (route.intent === 'clear') {
        const reply = 'Cleared active screen highlights.';
        const turn = this._pushTurn('assistant', reply, { state: 'IDLE', action: 'clear_highlights' });
        return { ok: true, state: 'IDLE', reply, turn, targets: [], action: 'clear_highlights', provider_status: providerState };
      }
      if (!this.screenContext) {
        const reply = 'No active screen capture yet. Requesting screen capture + OCR first.';
        const turn = this._pushTurn('assistant', reply, { state: 'CAPTURING_SCREEN', action: 'request_capture' });
        return { ok: true, state: 'CAPTURING_SCREEN', reply, turn, targets: [], action: 'request_capture', provider_status: providerState };
      }
      const analysis = analyzeScreenWithOcrFallback({
        captureId: this.screenContext.capture_id,
        regions: this.screenContext.regions,
        query: input,
        providerState,
      });
      this.screenContext.last_targets = analysis.targets;
      const state = analysis.semantic_vision_available ? 'IDLE' : 'PROVIDER_UNAVAILABLE';
      const turn = this._pushTurn('assistant', analysis.explanation, {
        state,
        capture_id: this.screenContext.capture_id,
        targets: analysis.targets,
        provider_status: providerState,
      });
      return {
        ok: true,
        state,
        reply: analysis.explanation,
        turn,
        targets: analysis.targets,
        action: analysis.targets.length ? 'highlight' : 'none',
        provider_status: providerState,
      };
    }

    // General conversation when no LLM is configured
    const reply = 'AI language model is not configured (provider_not_configured; Gemini disabled by policy and local inference disabled). You can still capture the screen, search OCR text, highlight errors, or inspect AEGIS status.';
    const turn = this._pushTurn('assistant', reply, { state: 'PROVIDER_UNAVAILABLE', provider_status: providerState });
    return { ok: true, state: 'PROVIDER_UNAVAILABLE', reply, turn, targets: [], action: 'none', provider_status: providerState };
  }
}
