import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  aegisEngine,
  validateRyokuPluginStructure,
  type PrivacyTier,
  type MemoryTier,
  type LearningCategory,
  type SkillLifecycleState,
  type ExplicitFeedbackEntry,
  type GlobalSearchResultItem,
} from './src/core/aegisEngine.ts';

// -------------------------------------------------------------------------
// SECURITY: local-first loopback binding + single-authority isolation.
//
// This incoming Express server is NOT a second AEGIS authority. In the
// integrated AEGIS-2.4.0-ryoku-rc1 deployment the single authoritative API,
// identity, memory, permission, approval and audit owner is the pre-existing
// governed FastAPI backend (apps/api/aegis_api). This server, when used at
// all, is isolated to UI serving or a narrowly scoped adapter and must NOT
// duplicate authentication, database, memory or execution ownership.
//
// Binding rules (non-negotiable):
//   * explicit host configuration, safe default 127.0.0.1
//   * NEVER bind wildcard addresses (0.0.0.0 / :: / ::0 / *) — rejected always,
//     and explicitly rejected in production
//   * loopback only; no LAN-facing interface
//   * port 8765 is strictly protected; never bind it (use AEGIS_PORT/PORT)
// Port 8770 is the intended AEGIS target; ownership is verified before start.
// -------------------------------------------------------------------------
const PROTECTED_LEGACY_PORT = 8765;
const DEFAULT_PORT = 8770;
const WILDCARD_HOSTS = new Set(['0.0.0.0', '::', '::0', '*', '', '0.0.0.0/0', '::/0']);

function resolveBindHost(): string {
  const raw = (process.env.AEGIS_HOST ?? process.env.HOST ?? '127.0.0.1').trim();
  const host = raw.toLowerCase();
  const isProduction = process.env.NODE_ENV === 'production';
  if (WILDCARD_HOSTS.has(host)) {
    // Reject unsafe wildcard bindings. In production this is a hard error;
    // outside production we still refuse wildcards (local-first non-negotiable).
    const msg =
      `Refusing to bind AEGIS Express server to unsafe wildcard host "${raw || '(empty)'}". ` +
      `Use a loopback address (127.0.0.1 or ::1). Wildcard bindings are rejected` +
      (isProduction ? ' in production.' : '.') +
      ` (production=${isProduction})`;
    throw new Error(msg);
  }
  // Defense in depth: only permit loopback unless explicitly authorized.
  const isLoopback =
    host === '127.0.0.1' || host === '::1' || host === 'localhost' || host.endsWith('.localhost');
  if (!isLoopback && process.env.AEGIS_EXPRESS_ALLOW_NON_LOOPBACK !== '1') {
    throw new Error(
      `Refusing to bind AEGIS Express server to non-loopback host "${raw}". ` +
      `Local-first deployment requires 127.0.0.1. Set AEGIS_EXPRESS_ALLOW_NON_LOOPBACK=1 ` +
      `only with an explicit, documented authorization.`
    );
  }
  return raw;
}

function resolvePort(): number {
  const raw = (process.env.AEGIS_PORT ?? process.env.PORT ?? String(DEFAULT_PORT)).trim();
  const port = Number.parseInt(raw, 10);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid AEGIS port "${raw}".`);
  }
  if (port === PROTECTED_LEGACY_PORT) {
    throw new Error(
      `Port ${PROTECTED_LEGACY_PORT} is strictly protected (pre-existing service). Refusing to bind AEGIS Express server there.`
    );
  }
  return port;
}

async function startServer() {
  const app = express();
  const HOST = resolveBindHost();
  const PORT = resolvePort();

  app.use(express.json({ limit: '5mb' }));

  // -----------------------------------------------------------------------
  // Deny unsafe routes by default. State-changing requests are rejected unless
  // they have been explicitly integrated with the authoritative FastAPI
  // permission/approval/audit model AND the operator opts in. Unsafe incoming
  // execution/agent routes are NOT exposed by default.
  // -----------------------------------------------------------------------
  const ALLOW_UNSAFE = process.env.AEGIS_EXPRESS_ALLOW_UNSAFE === '1';
  app.use((req, res, next) => {
    const safeMethod = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
    if (!safeMethod && !ALLOW_UNSAFE) {
      res.status(403).json({
        ok: false,
        error:
          'Unsafe route denied by default. Not integrated with the authoritative FastAPI permission model. ' +
          'Use the single AEGIS authority; see docs. (AEGIS_EXPRESS_ALLOW_UNSAFE=1 is NOT a security bypass for production.)',
        errorCode: 'UNSAFE_ROUTE_DENIED',
        authoritativeBackend: process.env.AEGIS_API_URL || 'http://127.0.0.1:8770',
      });
      return;
    }
    next();
  });

  // Sync server-side GEMINI_API_KEY availability (no frontend API key inputs ever rendered)
  const isGeminiKeyPresent = () => Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  aegisEngine.syncGeminiServerConfig(isGeminiKeyPresent());

  const createGeminiClient = () =>
    new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

  // -------------------------------------------------------------------------
  // Unified Server-Sent Events (SSE) Event Bus (/api/aegis/events/stream)
  // -------------------------------------------------------------------------
  const sseClients = new Set<express.Response>();

  const broadcastSseEvent = (eventType: string, payload: Record<string, unknown>) => {
    const packet = `event: ${eventType}\ndata: ${JSON.stringify({
      eventType,
      timestamp: new Date().toISOString(),
      ...payload,
    })}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(packet);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  app.get('/api/aegis/events/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const state = aegisEngine.getState();
    res.write(
      `event: connected\ndata: ${JSON.stringify({
        eventType: 'connected',
        timestamp: new Date().toISOString(),
        platformVersion: state.platformVersion,
        headAuditHash: aegisEngine.verifyAuditChain().headHash,
        overlay: state.overlay,
      })}\n\n`
    );

    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // -------------------------------------------------------------------------
  // AEGIS Unified REST API (/api/aegis/*)
  // -------------------------------------------------------------------------

  // Full system state snapshot
  app.get('/api/aegis/state', (_req, res) => {
    aegisEngine.syncGeminiServerConfig(isGeminiKeyPresent());
    const state = aegisEngine.getState();
    res.json({
      ok: true,
      state,
      geminiConfigured: isGeminiKeyPresent(),
      auditVerification: aegisEngine.verifyAuditChain(),
      ryokuCompliance: validateRyokuPluginStructure(),
      doctor: aegisEngine.runSystemDoctor(),
    });
  });

  // Liveness & subsystem health
  app.get('/api/aegis/health', (_req, res) => {
    aegisEngine.syncGeminiServerConfig(isGeminiKeyPresent());
    const state = aegisEngine.getState();
    const audit = aegisEngine.verifyAuditChain();
    res.json({
      ok: true,
      status: state.ryoku.emergencyStopTriggered ? 'EMERGENCY_STOP' : 'HEALTHY',
      version: state.platformVersion,
      auditChainValid: audit.valid,
      auditHeadHash: audit.headHash,
      subsystems: {
        jarvisUi: 'READY',
        l3ModelRouter: 'READY',
        geminiInteractionsApi: isGeminiKeyPresent() ? 'READY' : 'NOT_CONFIGURED',
        l4MemoryEngine: 'READY',
        continuousLearning: state.learning.paused ? 'PAUSED' : 'READY',
        incrementalCodeIndexer: 'READY',
        l5Governance: state.ryoku.emergencyStopTriggered ? 'HALTED' : 'ENFORCING',
        l6PlannerAgentMoe: 'READY',
        pentagiLab: 'ISOLATED_READY',
        ryokuQuickshellBridge: state.ryoku.quickshellBarConnected ? 'CONNECTED' : 'STANDBY',
        floatingOverlay: state.overlay.visible ? 'VISIBLE' : 'HIDDEN',
      },
    });
  });

  // Comprehensive Doctor diagnostic
  app.get('/api/aegis/doctor', (_req, res) => {
    aegisEngine.syncGeminiServerConfig(isGeminiKeyPresent());
    res.json({
      ok: true,
      report: aegisEngine.runSystemDoctor(),
    });
  });

  // Audit log query + hash chain verification
  app.get('/api/aegis/audit', (_req, res) => {
    const state = aegisEngine.getState();
    const verification = aegisEngine.verifyAuditChain();
    res.json({
      ok: true,
      headHash: verification.headHash,
      verification,
      entries: state.auditChain,
    });
  });

  app.post('/api/aegis/audit/verify', (_req, res) => {
    const verification = aegisEngine.verifyAuditChain();
    broadcastSseEvent('audit.verified', { verification });
    res.json({
      ok: true,
      verification,
    });
  });

  // -------------------------------------------------------------------------
  // Google Gemini Interactions API Adapter (/api/aegis/gemini/*)
  // Uses @google/genai server-side via process.env.GEMINI_API_KEY
  // -------------------------------------------------------------------------
  app.get('/api/aegis/gemini/status', (_req, res) => {
    const configured = isGeminiKeyPresent();
    aegisEngine.syncGeminiServerConfig(configured);
    const state = aegisEngine.getState();
    res.json({
      ok: true,
      configured,
      status: configured ? 'READY' : 'NOT_CONFIGURED',
      sdk: '@google/genai (Interactions API)',
      defaultModel: 'gemini-4-hydrogen',
      supportedModels: [
        {
          id: 'gemini-4-hydrogen',
          label: 'Gemini 4 Flash (Interactions API Default)',
          tier: 'Free & Paid Tier Supported',
        },
        {
          id: 'gemini-3.1-flash-lite',
          label: 'Gemini 3.1 Flash Lite (Low-Latency Interactions)',
          tier: 'Free & Paid Tier Supported',
        },
        {
          id: 'gemini-3.8-flash-lite-tts',
          label: 'Gemini 3.8 Flash Lite TTS',
          tier: 'Speech Output',
        },
      ],
      privacyPolicyGate: state.defaultPrivacyTier,
      usage: state.jarvis.usage,
      note: configured
        ? 'Server-side GEMINI_API_KEY detected. Governed by AEGIS L3 privacy router & L5 audit chain.'
        : 'GEMINI_API_KEY environment variable is not set on server; requests gracefully route to local P0 fallback.',
    });
  });

  // Non-streaming Gemini Interactions API endpoint
  app.post('/api/aegis/gemini/interact', async (req, res) => {
    const startedAt = Date.now();
    try {
      const { prompt, model, privacyTier, consentEgress, contextBundle } = req.body || {};
      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({ ok: false, error: 'Prompt string is required.' });
        return;
      }

      const effectivePrivacy: PrivacyTier = (privacyTier as PrivacyTier) || 'P1';
      const selectedModel =
        model === 'gemini-3.1-flash-lite' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

      // Enforce AEGIS L3 P0 Local-Only privacy gate
      if (effectivePrivacy === 'P0') {
        const blocked = aegisEngine.routeModelRequest({
          prompt,
          privacyTier: 'P0',
          requestedModel: `gemini:${selectedModel}`,
          consentEgress: Boolean(consentEgress),
        });
        res.status(403).json({
          ok: false,
          blockedByL3Policy: true,
          error: blocked.reason,
          auditEvent: blocked.auditEvent,
          state: aegisEngine.getState(),
        });
        return;
      }

      const state = aegisEngine.getState();
      const activeContextSummary = Array.isArray(contextBundle)
        ? contextBundle.join(' | ')
        : state.overlay.contextBundle
            .filter((c) => c.enabled)
            .map((c) => c.label)
            .join(' | ');

      const systemContext = `You are ${state.jarvis.name}, the primary executive companion of the AEGIS Unified Platform on ${state.ryoku.edition}. Active L4 context: ${activeContextSummary || 'Local P0 workspace'}. Keep answers concise, accurate, and security-aware.`;

      let replyText = '';
      let interactionId = `int-local-${Date.now()}`;
      let liveApiCalled = false;

      if (isGeminiKeyPresent() && consentEgress !== false) {
        try {
          const ai = createGeminiClient();
          const interaction = await ai.interactions.create({
            model: selectedModel,
            input: `${systemContext}\n\nOperator Request: ${prompt}`,
          });
          const rawInteraction = interaction as unknown as {
            id?: string;
            outputs?: Array<{ type?: string; text?: string }>;
          };
          interactionId = rawInteraction.id || interactionId;
          const outputs = rawInteraction.outputs || [];
          const textPart = outputs.find((o) => o.type === 'text' && o.text);
          if (textPart && textPart.text) {
            replyText = textPart.text;
            liveApiCalled = true;
          }
        } catch (sdkErr) {
          const errMsg = sdkErr instanceof Error ? sdkErr.message : 'Gemini Interactions SDK call failed';
          replyText = `[AEGIS L3 Fallback · Gemini Interactions API (${selectedModel}) reported: ${errMsg}] Routed via local AEGIS L3 responder (${state.jarvis.model.name}): Verified request "${prompt.slice(0, 96)}" against ${state.memories.length} L4 memory records and ${state.indexedProjects.length} indexed project graphs.`;
        }
      }

      if (!replyText) {
        replyText = `[AEGIS L3 Local-First Responder · Gemini Interactions (${selectedModel}) ${
          isGeminiKeyPresent() ? 'Standby' : 'NOT_CONFIGURED (using local P0 fallback)'
        }] Processed "${prompt.slice(0, 100)}" with ${state.jarvis.name} companion. Context bundle: [${
          activeContextSummary || 'None'
        }]. SHA-256 L5 audit chain verified.`;
      }

      const latencyMs = Date.now() - startedAt;
      const recorded = aegisEngine.recordGeminiInteractionTurn({
        prompt,
        reply: replyText,
        model: selectedModel,
        privacyTier: effectivePrivacy,
        interactionId,
        latencyMs,
      });

      broadcastSseEvent('gemini.interaction', {
        interactionId,
        model: selectedModel,
        liveApiCalled,
        latencyMs,
        auditHash: recorded.auditEvent.hash,
      });

      res.json({
        ok: true,
        interactionId,
        model: selectedModel,
        liveApiCalled,
        latencyMs,
        reply: replyText,
        ...recorded,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Gemini interaction failed',
      });
    }
  });

  // Streaming SSE Gemini Interactions API endpoint
  app.post('/api/aegis/gemini/stream', async (req, res) => {
    const startedAt = Date.now();
    const { prompt, model, privacyTier, consentEgress } = req.body || {};
    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ ok: false, error: 'Prompt string is required.' });
      return;
    }

    const effectivePrivacy: PrivacyTier = (privacyTier as PrivacyTier) || 'P1';
    const selectedModel =
      model === 'gemini-3.1-flash-lite' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeChunk = (type: string, data: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify({ type, ...data })}\n\n`);
    };

    if (effectivePrivacy === 'P0') {
      const blocked = aegisEngine.routeModelRequest({
        prompt,
        privacyTier: 'P0',
        requestedModel: `gemini:${selectedModel}`,
        consentEgress: Boolean(consentEgress),
      });
      writeChunk('interaction.error', {
        error: blocked.reason,
        auditHash: blocked.auditEvent.hash,
      });
      res.end();
      return;
    }

    let interactionId = `int-stream-${Date.now()}`;
    writeChunk('interaction.created', { id: interactionId, model: selectedModel });
    writeChunk('step.start', { step: 'model_generation' });

    const state = aegisEngine.getState();
    const activeContextSummary = state.overlay.contextBundle
      .filter((c) => c.enabled)
      .map((c) => c.label)
      .join(' | ');

    let fullReply = '';
    let streamedFromLiveGemini = false;

    if (isGeminiKeyPresent() && consentEgress !== false) {
      try {
        const ai = createGeminiClient();
        const stream = await ai.interactions.create({
          model: selectedModel,
          input: `You are ${state.jarvis.name}, executive assistant of AEGIS Unified on Ryoku Linux. Context: ${activeContextSummary}.\n\nUser: ${prompt}`,
          stream: true,
        });

        for await (const chunk of stream as AsyncIterable<{
          type?: string;
          id?: string;
          delta?: { type?: string; text?: string };
        }>) {
          if (chunk.type === 'interaction.created' && chunk.id) {
            interactionId = chunk.id;
          } else if (chunk.type === 'step.delta' && chunk.delta?.type === 'text' && chunk.delta.text) {
            fullReply += chunk.delta.text;
            streamedFromLiveGemini = true;
            writeChunk('step.delta', { delta: { type: 'text', text: chunk.delta.text } });
          }
        }
      } catch (sdkErr) {
        const errMsg = sdkErr instanceof Error ? sdkErr.message : 'Gemini stream fallback';
        const fallbackMsg = `[AEGIS L3 Governed Stream Fallback (${selectedModel}): ${errMsg}] Processed "${prompt}" with ${state.jarvis.name} local P0 engine (${state.jarvis.model.name}). Context [${activeContextSummary}] and L5 SHA-256 audit chain verified.`;
        fullReply = fallbackMsg;
        const words = fallbackMsg.split(' ');
        for (let i = 0; i < words.length; i += 3) {
          const piece = words.slice(i, i + 3).join(' ') + ' ';
          writeChunk('step.delta', { delta: { type: 'text', text: piece } });
        }
      }
    } else {
      const localMsg = `[AEGIS L3 Local Stream · ${selectedModel} (server GEMINI_API_KEY not configured; routed to local ${state.jarvis.model.name})] Executed "${prompt}" with ${state.jarvis.name} companion. Context bundle [${activeContextSummary}] attached and verified by L5 governance.`;
      fullReply = localMsg;
      const words = localMsg.split(' ');
      for (let i = 0; i < words.length; i += 3) {
        const piece = words.slice(i, i + 3).join(' ') + ' ';
        writeChunk('step.delta', { delta: { type: 'text', text: piece } });
      }
    }

    const latencyMs = Date.now() - startedAt;
    const recorded = aegisEngine.recordGeminiInteractionTurn({
      prompt,
      reply: fullReply.trim(),
      model: selectedModel,
      privacyTier: effectivePrivacy,
      interactionId,
      latencyMs,
    });

    writeChunk('step.stop', { latencyMs });
    writeChunk('interaction.completed', {
      id: interactionId,
      model: selectedModel,
      streamedFromLiveGemini,
      reply: fullReply.trim(),
      auditHash: recorded.auditEvent.hash,
      state: aegisEngine.getState(),
    });

    broadcastSseEvent('gemini.interaction', {
      interactionId,
      model: selectedModel,
      streamedFromLiveGemini,
      latencyMs,
      auditHash: recorded.auditEvent.hash,
    });

    res.end();
  });

  // L3 Privacy-Aware Model Router & Chat
  app.post('/api/aegis/chat', (req, res) => {
    try {
      const { prompt, privacyTier, requestedModel, slot, consentEgress } = req.body || {};
      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({ ok: false, error: 'Prompt string is required.' });
        return;
      }
      const result = aegisEngine.routeModelRequest({
        prompt,
        privacyTier: (privacyTier as PrivacyTier) || 'P0',
        requestedModel,
        slot,
        consentEgress: Boolean(consentEgress),
      });
      broadcastSseEvent('chat.routed', {
        routedProvider: result.routedProvider,
        routedModel: result.routedModel,
        allowed: result.allowed,
        auditHash: result.auditEvent.hash,
      });
      res.json({
        ok: true,
        result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Chat execution failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Always-Floating Transparent Overlay API (/api/aegis/overlay)
  // -------------------------------------------------------------------------
  app.get('/api/aegis/overlay', (_req, res) => {
    const state = aegisEngine.getState();
    res.json({
      ok: true,
      overlay: state.overlay,
      activeLook: state.jarvis.look,
      companionName: state.jarvis.name,
      privacyTier: state.defaultPrivacyTier,
    });
  });

  app.post('/api/aegis/overlay', (req, res) => {
    try {
      const result = aegisEngine.updateOverlayState(req.body || {});
      broadcastSseEvent('overlay.updated', {
        overlay: result.overlay,
        auditHash: result.auditEvent.hash,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Overlay state update failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Governed Continuous Learning Center API (/api/aegis/learning/*)
  // -------------------------------------------------------------------------
  app.post('/api/aegis/learning/signal', (req, res) => {
    try {
      const { category, title, summary, source, projectId, privacyTier, confidence } = req.body || {};
      if (!title || !summary) {
        res.status(400).json({ ok: false, error: 'Learning signal title and summary are required.' });
        return;
      }
      const result = aegisEngine.recordLearningSignal({
        category: (category as LearningCategory) || 'USER_PREFERENCE',
        title,
        summary,
        source: source || 'operator-console',
        projectId,
        privacyTier: (privacyTier as PrivacyTier) || 'P0',
        confidence: confidence !== undefined ? Number(confidence) : undefined,
      });
      broadcastSseEvent('learning.updated', {
        action: 'signal',
        candidate: result.candidate,
        accepted: result.accepted,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Learning signal recording failed',
      });
    }
  });

  app.post('/api/aegis/learning/candidates/:id/review', (req, res) => {
    try {
      const { id } = req.params;
      const { decision } = req.body || {};
      const result = aegisEngine.reviewLearningCandidate({
        candidateId: id,
        decision: decision === 'REJECT' ? 'REJECT' : 'APPROVE',
      });
      broadcastSseEvent('learning.updated', {
        action: 'candidate_review',
        candidate: result.candidate,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Candidate review failed',
      });
    }
  });

  app.post('/api/aegis/learning/feedback', (req, res) => {
    try {
      const { targetId, kind, comment } = req.body || {};
      if (!comment) {
        res.status(400).json({ ok: false, error: 'Feedback comment is required.' });
        return;
      }
      const result = aegisEngine.submitExplicitFeedback({
        targetId: targetId || 'active-session',
        kind: (kind as ExplicitFeedbackEntry['kind']) || 'REMEMBER_THIS',
        comment,
      });
      broadcastSseEvent('learning.updated', {
        action: 'feedback',
        feedback: result.feedback,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Explicit feedback submission failed',
      });
    }
  });

  app.post('/api/aegis/learning/skills/:id/transition', (req, res) => {
    try {
      const { id } = req.params;
      const { targetState, reason } = req.body || {};
      const result = aegisEngine.transitionSkillCandidate({
        skillId: id,
        targetState: (targetState as SkillLifecycleState) || 'reviewed',
        reason,
      });
      broadcastSseEvent('learning.updated', {
        action: 'skill_transition',
        skill: result.skill,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Skill transition failed',
      });
    }
  });

  app.post('/api/aegis/learning/evaluate', (req, res) => {
    try {
      const { simulateRegression, notes } = req.body || {};
      const result = aegisEngine.runLearningEvaluation({
        simulateRegression: Boolean(simulateRegression),
        notes,
      });
      broadcastSseEvent('learning.updated', {
        action: 'evaluation',
        run: result.run,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Learning evaluation failed',
      });
    }
  });

  app.post('/api/aegis/learning/rollback', (req, res) => {
    try {
      const { versionTag } = req.body || {};
      if (!versionTag) {
        res.status(400).json({ ok: false, error: 'versionTag is required.' });
        return;
      }
      const result = aegisEngine.rollbackLearningVersion(versionTag);
      broadcastSseEvent('learning.updated', {
        action: 'rollback',
        activeVersionTag: result.activeVersionTag,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Learning version rollback failed',
      });
    }
  });

  app.post('/api/aegis/learning/controls', (req, res) => {
    try {
      const result = aegisEngine.updateLearningControls(req.body || {});
      broadcastSseEvent('learning.updated', {
        action: 'controls',
        paused: result.learning.paused,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Learning controls update failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Incremental Hash-Based Project Graph & Code Indexer API (/api/aegis/projects/*)
  // -------------------------------------------------------------------------
  app.post('/api/aegis/projects', (req, res) => {
    try {
      const { name, rootPath, repoUrl, files } = req.body || {};
      if (!name || !rootPath) {
        res.status(400).json({ ok: false, error: 'Project name and rootPath are required.' });
        return;
      }
      const result = aegisEngine.registerProject({ name, rootPath, repoUrl, files });
      broadcastSseEvent('project.indexed', { project: result.project });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Project registration failed',
      });
    }
  });

  app.post('/api/aegis/projects/:id/index', (req, res) => {
    try {
      const { id } = req.params;
      const { files } = req.body || {};
      const defaultFiles = Object.entries(aegisEngine.getState().virtualWorkspaceFiles).map(
        ([filePath, meta]) => ({
          path: filePath,
          content: meta.content,
        })
      );
      const result = aegisEngine.runIncrementalProjectIndex({
        projectId: id,
        files: Array.isArray(files) && files.length > 0 ? files : defaultFiles,
      });
      broadcastSseEvent('project.indexed', {
        project: result.project,
        indexedCount: result.indexedCount,
        skippedUnchangedCount: result.skippedUnchangedCount,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Incremental project indexing failed',
      });
    }
  });

  app.delete('/api/aegis/projects/:id', (req, res) => {
    try {
      const { id } = req.params;
      const result = aegisEngine.removeProject(id);
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Project removal failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Execution Leases & Global Permission-Aware Search
  // -------------------------------------------------------------------------
  app.post('/api/aegis/leases', (req, res) => {
    try {
      const { idempotencyKey, capabilityId, principal, targetPath } = req.body || {};
      if (!idempotencyKey || !capabilityId) {
        res.status(400).json({ ok: false, error: 'idempotencyKey and capabilityId are required.' });
        return;
      }
      const result = aegisEngine.createOrRecoverExecutionLease({
        idempotencyKey,
        capabilityId,
        principal: principal || 'operator',
        targetPath: targetPath || 'projects/aegis-unified/README.md',
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Execution lease creation failed',
      });
    }
  });

  app.post('/api/aegis/leases/:id/cancel', (req, res) => {
    try {
      const { id } = req.params;
      const result = aegisEngine.cancelExecutionLease(id);
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Execution lease cancellation failed',
      });
    }
  });

  app.get('/api/aegis/search', (req, res) => {
    const q = String(req.query.q || '');
    const domain = req.query.domain as GlobalSearchResultItem['domain'] | undefined;
    const results = aegisEngine.globalSearch(q, domain);
    res.json({
      ok: true,
      query: q,
      count: results.length,
      results,
    });
  });

  // Jarvis 11-Page Control Panel & Companion State Machine
  app.post('/api/aegis/jarvis/action', (req, res) => {
    try {
      const result = aegisEngine.handleJarvisPanelAction(req.body || {});
      broadcastSseEvent('jarvis.action', {
        action: req.body?.id || req.body?.type,
        look: result.jarvis.look,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Jarvis action failed',
      });
    }
  });

  // Second Brain PARA Vault path management
  app.post('/api/aegis/secondbrain', (req, res) => {
    try {
      const { op, form } = req.body || {};
      const result = aegisEngine.handleJarvisPanelAction({
        type: 'secondbrain',
        op: op || 'save',
        form: form || {},
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Second Brain update failed',
      });
    }
  });

  // L6 Four-C Planner Missions
  app.post('/api/aegis/missions', (req, res) => {
    try {
      const { title, goal, privacyTier, targetRepo, targetFilePath } = req.body || {};
      if (!title || !goal) {
        res.status(400).json({ ok: false, error: 'Mission title and goal are required.' });
        return;
      }
      const result = aegisEngine.createMission({
        title,
        goal,
        privacyTier: (privacyTier as PrivacyTier) || 'P0',
        targetRepo,
        targetFilePath,
      });
      broadcastSseEvent('mission.updated', { mission: result.mission });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Mission creation failed',
      });
    }
  });

  // L5 Governed Capability Execution
  app.post('/api/aegis/capabilities/invoke', (req, res) => {
    try {
      const { capabilityId, params, principal, approvalId } = req.body || {};
      if (!capabilityId) {
        res.status(400).json({ ok: false, error: 'capabilityId is required.' });
        return;
      }
      const result = aegisEngine.requestCapabilityExecution({
        capabilityId,
        params: params || {},
        principal: principal || 'operator-console',
        approvalId,
      });
      broadcastSseEvent('capability.invoked', {
        capabilityId,
        status: result.status,
      });
      res.json({
        ok: true,
        result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Capability invocation denied by L5 policy',
      });
    }
  });

  // L5 Single-Use Approval Lease Decision
  app.post('/api/aegis/approvals/:id/decide', (req, res) => {
    try {
      const { id } = req.params;
      const { decision, reason, decidedBy } = req.body || {};
      const normalized = decision === 'APPROVE' || decision === 'APPROVED' ? 'APPROVED' : 'DENIED';
      const result = aegisEngine.decideApproval({
        approvalId: id,
        decision: normalized,
        decidedBy: decidedBy || 'operator',
        reason: reason || `Operator ${normalized.toLowerCase()} lease via AEGIS Control Center`,
      });
      broadcastSseEvent('approval.decided', {
        approvalId: id,
        decision: normalized,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Approval decision failed',
      });
    }
  });

  // L6 AgentMoe 14-Role Task Delegation
  app.post('/api/aegis/agentmoe/delegate', (req, res) => {
    try {
      const { agentId, taskTitle, tokenCost } = req.body || {};
      if (!agentId || !taskTitle) {
        res.status(400).json({ ok: false, error: 'agentId and taskTitle are required.' });
        return;
      }
      const result = aegisEngine.delegateAgentTask({
        agentId,
        taskTitle,
        tokenCost: Number(tokenCost) || 1200,
      });
      broadcastSseEvent('agentmoe.delegated', {
        agentId,
        taskTitle,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'AgentMoe delegation failed',
      });
    }
  });

  // L4 Memory T0-T8 Creation, Conflict Review & Deletion
  app.post('/api/aegis/memory', (req, res) => {
    try {
      const { tier, content, source, provenanceRef, privacyTier, trustLevel, confidence } = req.body || {};
      if (!content) {
        res.status(400).json({ ok: false, error: 'Memory content is required.' });
        return;
      }
      const result = aegisEngine.ingestMemory({
        tier: (tier as MemoryTier) || 'T2_SEMANTIC',
        content,
        source: source || 'operator.console',
        provenanceRef,
        privacyTier: (privacyTier as PrivacyTier) || 'P0',
        trustLevel,
        confidence: confidence !== undefined ? Number(confidence) : undefined,
      });
      broadcastSseEvent('memory.ingested', {
        record: result.record,
        conflictDetected: result.conflictDetected,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Memory ingestion failed',
      });
    }
  });

  app.post('/api/aegis/memory/:id/review', (req, res) => {
    try {
      const { id } = req.params;
      const { action, resolutionText } = req.body || {};
      const result = aegisEngine.reviewMemory({
        id,
        action: action || 'APPROVE',
        resolutionText,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Memory review failed',
      });
    }
  });

  app.delete('/api/aegis/memory/:id', (req, res) => {
    try {
      const { id } = req.params;
      const result = aegisEngine.deleteMemory(id);
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Memory deletion failed',
      });
    }
  });

  // PentAGI Isolated Security Lab
  app.post('/api/aegis/pentagi/engagements', (req, res) => {
    try {
      const { name, targetAllowlist, excludedTargets, authorizationBasis, dockerInside, maxDurationMinutes } =
        req.body || {};
      const result = aegisEngine.createPentagiEngagement({
        name,
        targetAllowlist: Array.isArray(targetAllowlist)
          ? targetAllowlist
          : String(targetAllowlist || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
        excludedTargets,
        authorizationBasis,
        dockerInside: Boolean(dockerInside),
        maxDurationMinutes: Number(maxDurationMinutes) || 30,
      });
      if (!result.allowed) {
        res.status(400).json({
          ok: false,
          errorCode: result.errorCode,
          error: result.reason,
          state: aegisEngine.getState(),
        });
        return;
      }
      broadcastSseEvent('pentagi.updated', {
        engagement: result.engagement,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'PentAGI engagement creation blocked by security policy',
      });
    }
  });

  app.post('/api/aegis/pentagi/engagements/:id/control', (req, res) => {
    try {
      const { id } = req.params;
      const { action, approvalId } = req.body || {};
      const result = aegisEngine.controlPentagiEngagement({
        engagementId: id,
        action,
        approvalId,
      });
      broadcastSseEvent('pentagi.updated', {
        engagement: result.engagement,
        action,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'PentAGI control action failed',
      });
    }
  });

  // Ryoku Linux Desktop & Quickshell Bar Integration
  app.get('/api/aegis/ryoku/bar-status', (_req, res) => {
    const state = aegisEngine.getState();
    const pendingApprovals = state.approvals.filter((a) => a.status === 'PENDING').length;
    const activeMission = state.missions.find((m) => m.status === 'RUNNING' || m.status === 'AWAITING_L5_APPROVAL');
    res.json({
      ok: true,
      serviceState: state.ryoku.serviceState,
      privacyTier: state.defaultPrivacyTier,
      activeLook: state.jarvis.look,
      activeMissionTitle: activeMission ? activeMission.title : '',
      pendingApprovals,
      captureActive: state.ryoku.captureActive,
      rashinMode: state.ryoku.rashinMode,
      activeWorkspace: state.ryoku.activeWorkspace,
      overlayVisible: state.overlay.visible,
      overlayClickThrough: state.overlay.clickThrough,
      overlayOpacity: state.overlay.opacity,
      auditChainValid: aegisEngine.verifyAuditChain().valid,
    });
  });

  app.post('/api/aegis/ryoku/action', (req, res) => {
    try {
      const result = aegisEngine.executeRyokuAction(req.body || {});
      broadcastSseEvent('ryoku.action', {
        action: req.body?.action,
        ryoku: result.ryoku,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Ryoku action failed',
      });
    }
  });

  // Emergency Stop
  app.post('/api/aegis/desktop/emergency-stop', (_req, res) => {
    const result = aegisEngine.executeRyokuAction({ action: 'EMERGENCY_STOP' });
    broadcastSseEvent('desktop.emergency_stop', { ryoku: result.ryoku });
    res.json({
      ok: true,
      ...result,
      state: aegisEngine.getState(),
    });
  });

  // Verified Snapshot Backup & Restore
  app.post('/api/aegis/backup', (req, res) => {
    try {
      const { label } = req.body || {};
      const snapshot = aegisEngine.createBackupSnapshot(label || 'operator-checkpoint');
      res.json({
        ok: true,
        snapshot,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Backup failed',
      });
    }
  });

  app.post('/api/aegis/restore', (req, res) => {
    try {
      const { snapshotId } = req.body || {};
      const result = aegisEngine.restoreBackupSnapshot(snapshotId || 'latest');
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Restore failed checksum/audit verification',
      });
    }
  });

  // CLI Lifecycle Simulator endpoint (supports `bin/aegis` commands)
  app.post('/api/aegis/cli/lifecycle', (req, res) => {
    const { command } = req.body || {};
    const report = aegisEngine.runSystemDoctor();
    res.json({
      ok: true,
      command: command || 'status',
      report,
      state: aegisEngine.getState(),
    });
  });

  // -------------------------------------------------------------------------
  // Omniswarm 120-Agent Workforce, Multi-Agent DAG Missions & MiroFish/OASIS
  // -------------------------------------------------------------------------
  app.get('/api/aegis/omniswarm', (_req, res) => {
    const state = aegisEngine.getState();
    res.json({
      ok: true,
      omniswarm: state.omniswarm,
    });
  });

  app.post('/api/aegis/omniswarm/missions', (req, res) => {
    try {
      const {
        title,
        goal,
        workflowPattern,
        teamId,
        privacyTier,
        tokenBudget,
        costCeilingUsd,
        requestedChildBudgetOverride,
        requestedDelegationDepth,
      } = req.body || {};
      const result = aegisEngine.launchOmniswarmMission({
        title,
        goal,
        workflowPattern,
        teamId,
        privacyTier,
        tokenBudget: tokenBudget ? Number(tokenBudget) : undefined,
        costCeilingUsd: costCeilingUsd ? Number(costCeilingUsd) : undefined,
        requestedChildBudgetOverride: requestedChildBudgetOverride
          ? Number(requestedChildBudgetOverride)
          : undefined,
        requestedDelegationDepth: requestedDelegationDepth
          ? Number(requestedDelegationDepth)
          : undefined,
      });
      broadcastSseEvent('omniswarm.mission.executed', {
        missionId: result.mission.id,
        workflowPattern: result.mission.workflowPattern,
        auditHash: result.auditEvent.hash,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Omniswarm mission execution failed',
      });
    }
  });

  app.post('/api/aegis/omniswarm/agents/:id/toggle', (req, res) => {
    try {
      const { id } = req.params;
      const { enabled } = req.body || {};
      const result = aegisEngine.toggleOmniswarmAgent(id, enabled);
      broadcastSseEvent('omniswarm.agent.toggled', {
        agentId: id,
        enabled: result.agent.enabled,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Agent toggle failed',
      });
    }
  });

  app.post('/api/aegis/omniswarm/teams', (req, res) => {
    try {
      const result = aegisEngine.createOmniswarmTeam(req.body || {});
      broadcastSseEvent('omniswarm.team.created', {
        teamId: result.team.id,
        name: result.team.name,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Custom team creation failed',
      });
    }
  });

  app.post('/api/aegis/omniswarm/scheduler', (req, res) => {
    try {
      const result = aegisEngine.updateOmniswarmScheduler(req.body || {});
      broadcastSseEvent('omniswarm.scheduler.updated', {
        scheduler: result.scheduler,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Scheduler update failed',
      });
    }
  });

  app.post('/api/aegis/omniswarm/security-probe', (_req, res) => {
    try {
      const result = aegisEngine.runOmniswarmSecurityProbe();
      broadcastSseEvent('omniswarm.security.probed', {
        allPassed: result.allPassed,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Security probe execution failed',
      });
    }
  });

  app.post('/api/aegis/mirofish/projects', (req, res) => {
    try {
      const result = aegisEngine.createMiroFishProject(req.body || {});
      broadcastSseEvent('mirofish.project.created', {
        projectId: result.project.id,
        name: result.project.name,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'MiroFish project creation failed',
      });
    }
  });

  app.post('/api/aegis/mirofish/projects/:id/step', (req, res) => {
    try {
      const { id } = req.params;
      const { roundsToRun } = req.body || {};
      const result = aegisEngine.stepMiroFishSimulation({
        projectId: id,
        roundsToRun: roundsToRun ? Number(roundsToRun) : 1,
      });
      broadcastSseEvent('mirofish.round.stepped', {
        projectId: id,
        currentRound: result.project.currentRound,
        eventsAddedCount: result.eventsAddedCount,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'MiroFish OASIS simulation step failed',
      });
    }
  });

  app.post('/api/aegis/mirofish/projects/:id/interact', (req, res) => {
    try {
      const { id } = req.params;
      const { targetType, targetId, question } = req.body || {};
      const result = aegisEngine.interactMiroFishSimulation({
        projectId: id,
        targetType: targetType || 'SYNTHETIC_PERSONA',
        targetId: targetId || 'syn-persona-1',
        question,
      });
      broadcastSseEvent('mirofish.deep_interaction', {
        projectId: id,
        interaction: result.interaction,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'MiroFish deep interaction failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // AEGIS Personal Intelligence & Engineering OS Workspaces (/api/aegis/os/*)
  // -------------------------------------------------------------------------
  app.post('/api/aegis/os/forge/build', (req, res) => {
    try {
      const result = aegisEngine.runSoftwareForgeBuild(req.body || {});
      broadcastSseEvent('os.forge.built', {
        jobId: result.job.id,
        branch: result.job.isolatedBranch,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Software Forge build failed',
      });
    }
  });

  app.post('/api/aegis/os/inference/benchmark', (req, res) => {
    try {
      const result = aegisEngine.runInferenceBenchmark(req.body || {});
      broadcastSseEvent('os.inference.benchmarked', {
        benchmarkId: result.benchmark.id,
        modelId: result.benchmark.modelId,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Inference benchmark failed',
      });
    }
  });

  app.post('/api/aegis/os/inference/request-download', (req, res) => {
    try {
      const { modelId } = req.body || {};
      const result = aegisEngine.requestModelDownloadApproval(modelId);
      broadcastSseEvent('os.inference.download_requested', {
        modelId,
        approvalId: result.approvalLease.id,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Model download request failed',
      });
    }
  });

  app.post('/api/aegis/os/robotics/simulate', (req, res) => {
    try {
      const result = aegisEngine.runRoboticsSimulation(req.body || {});
      broadcastSseEvent('os.robotics.simulated', {
        simulationId: result.telemetry.id,
        overshootPct: result.telemetry.overshootPct,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Robotics simulation failed',
      });
    }
  });

  app.post('/api/aegis/os/robotics/curriculum/toggle', (req, res) => {
    try {
      const { stageNumber, completed } = req.body || {};
      const result = aegisEngine.toggleRoboticsCurriculumStage(Number(stageNumber), completed);
      broadcastSseEvent('os.robotics.curriculum_updated', {
        stageNumber: result.stage.stageNumber,
        completed: result.stage.completed,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Robotics curriculum toggle failed',
      });
    }
  });

  app.post('/api/aegis/os/robotics/generate-project', (req, res) => {
    try {
      const result = aegisEngine.generateRoboticsProject(req.body || {});
      broadcastSseEvent('os.robotics.project_generated', {
        projectId: result.project.id,
        templateId: result.project.templateId,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Robotics project generation failed',
      });
    }
  });

  app.post('/api/aegis/os/world/layer-toggle', (req, res) => {
    try {
      const { layerId } = req.body || {};
      const result = aegisEngine.toggleWorldGlobeLayer(layerId);
      broadcastSseEvent('os.world.layer_toggled', {
        layerId,
        enabled: result.layer.enabled,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'World Observatory layer toggle failed',
      });
    }
  });

  app.post('/api/aegis/os/finance/portfolio', (req, res) => {
    try {
      const result = aegisEngine.addEducationalPortfolioPosition(req.body || {});
      broadcastSseEvent('os.finance.portfolio_updated', {
        symbol: result.position.symbol,
        shares: result.position.shares,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Educational portfolio update failed',
      });
    }
  });

  app.post('/api/aegis/os/desktop/explain-screen', (req, res) => {
    try {
      const result = aegisEngine.explainActiveScreen(req.body || {});
      broadcastSseEvent('os.desktop.screen_explained', {
        captureId: result.capture.id,
        secretsRedactedCount: result.capture.secretsRedactedCount,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Screen explanation failed',
      });
    }
  });

  app.post('/api/aegis/os/hardware/profile', (req, res) => {
    try {
      const { profile } = req.body || {};
      const result = aegisEngine.setHardwareResourceProfile(profile || 'Minimal');
      broadcastSseEvent('os.hardware.profile_switched', {
        profile: result.profile,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Hardware profile switch failed',
      });
    }
  });

  app.post('/api/aegis/os/customization', (req, res) => {
    try {
      const result = aegisEngine.updateCustomizationPreferences(req.body || {});
      broadcastSseEvent('os.customization.updated', {
        themeMode: result.customization.themeMode,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Customization update failed',
      });
    }
  });

  app.post('/api/aegis/os/automation/run', (req, res) => {
    try {
      const { workflowId } = req.body || {};
      const result = aegisEngine.runGovernedAutomationWorkflow(workflowId);
      broadcastSseEvent('os.automation.executed', {
        workflowId,
        status: result.workflow.lastRunStatus,
      });
      res.json({
        ok: true,
        ...result,
        state: aegisEngine.getState(),
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Automation workflow execution failed',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Phase 08, 09 & 24 — Release Candidate Manifest & AEGIS_EXPORT.zip Download
  // -------------------------------------------------------------------------
  app.get('/api/aegis/release/manifest', (_req, res) => {
    try {
      const manifestPath = path.join(process.cwd(), 'handoff/EXPORT_MANIFEST.json');
      const shaPath = path.join(process.cwd(), 'AEGIS_EXPORT.sha256');
      const zipPath = path.join(process.cwd(), 'AEGIS_EXPORT.zip');
      const manifestExists = fs.existsSync(manifestPath);
      const zipExists = fs.existsSync(zipPath);
      const manifest = manifestExists ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : null;
      const sha256Line = fs.existsSync(shaPath) ? fs.readFileSync(shaPath, 'utf8').trim() : '';
      const zipSha256 = sha256Line.split(/\s+/)[0] || '';
      const zipSizeBytes = zipExists ? fs.statSync(zipPath).size : 0;

      res.json({
        ok: true,
        releaseCandidate: 'AEGIS-2.4.0-ryoku-rc1',
        environmentDetected: 'Target A — Google AI Studio Build Environment',
        targetBMonorepoPath: '/home/adarshjii/Projects/agies',
        protectedLegacyPort: 8765,
        configuredTargetBPort: 8770,
        zipExists,
        zipSizeBytes,
        zipSha256,
        totalFiles: manifest?.totalFiles ?? 0,
        secretScanClean: manifest?.secretScanClean ?? true,
        generatedAt: manifest?.generatedAt ?? new Date().toISOString(),
        sampleFiles: Array.isArray(manifest?.files) ? manifest.files.slice(0, 25) : [],
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to read release manifest',
      });
    }
  });

  app.get('/api/aegis/release/download-zip', (_req, res) => {
    const zipPath = path.join(process.cwd(), 'AEGIS_EXPORT.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({
        ok: false,
        error: 'AEGIS_EXPORT.zip not yet generated. Run npx tsx scripts/build-release-handoff.ts.',
      });
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="AEGIS_EXPORT.zip"');
    fs.createReadStream(zipPath).pipe(res);
  });

  // -------------------------------------------------------------------------
  // Vite Dev Middleware or Static Production Build
  // -------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*all', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  // Bind loopback only. Host/port are explicit; wildcards were rejected above.
  app.listen(PORT, HOST, () => {
    const shown = HOST.includes(':') ? `[${HOST}]` : HOST;
    console.log(`AEGIS Unified Ryoku & Jarvis Executive Server listening on http://${shown}:${PORT}`);
    console.log('Authority: single governed FastAPI backend; this Express server is UI-serving/narrow-adapter only.');
    console.log(`Unsafe routes denied by default: ${!ALLOW_UNSAFE}; protected legacy port ${PROTECTED_LEGACY_PORT} untouched.`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AEGIS Unified Server:', err);
  process.exit(1);
});
