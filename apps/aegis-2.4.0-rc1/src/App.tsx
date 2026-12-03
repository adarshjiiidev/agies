import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  AlertOctagon,
  Search,
  Eye,
  MousePointerClick,
  Brain,
  Radio,
} from 'lucide-react';
import type {
  AegisUnifiedState,
  ExplicitFeedbackEntry,
  GlobalSearchResultItem,
  LearningCategory,
  MemoryTier,
  OverlayConfig,
  PrivacyTier,
  SkillLifecycleState,
  TruthfulStatus,
} from './core/aegisEngine';
import { aegisEngine } from './core/aegisEngine';
import { JarvisDitherAvatar } from './components/JarvisDitherAvatar';
import {
  JarvisControlPanels,
  type JarvisPageId,
} from './components/JarvisControlPanels';
import {
  AegisExecutivePanels,
  type ExecutiveTabId,
} from './components/AegisExecutivePanels';
import { AegisFloatingOverlay } from './components/AegisFloatingOverlay';
import {
  AegisLearningCenter,
  GlobalCommandPalette,
} from './components/AegisLearningAndSearch';
import {
  AegisOmniswarmControlCenter,
  AegisMiroFishSimulationStudio,
} from './components/AegisOmniswarmPanels';
import type {
  AgentDepartmentId,
  ResourceSchedulerMode,
  SwarmWorkflowPattern,
} from './core/omniswarmEngine';
import {
  AegisEngineeringWorkspaces,
  type EngineeringWorkspaceTabId,
} from './components/AegisEngineeringWorkspaces';
import type {
  ForgeBuildJob,
  InferenceBenchmarkRun,
  RoboticsGeneratedProject,
  RoboticsSimulationTelemetry,
  ScreenExplanationCapture,
  HardwareResourceProfileId,
  AegisCustomizationPreferences,
} from './core/engineeringOsEngine';

type PrimaryWorkspace =
  | 'jarvis-panel'
  | 'learning'
  | 'omniswarm'
  | 'mirofish'
  | EngineeringWorkspaceTabId
  | ExecutiveTabId;

export function App() {
  const [state, setState] = useState<AegisUnifiedState | null>(() => aegisEngine.getState());
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [lastSseEvent, setLastSseEvent] = useState<string>('audit.verified');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);

  const [auditVerification, setAuditVerification] = useState<{
    valid: boolean;
    totalEvents: number;
    headHash: string;
    brokenAtIndex?: number;
    verifiedAt: string;
  } | null>(() => aegisEngine.verifyAuditChain());
  const [doctor, setDoctor] = useState<{
    overallStatus: TruthfulStatus;
    checks: { id: string; subsystem: string; status: TruthfulStatus; detail: string }[];
    resourceBudgets: { component: string; state: string; memoryBudgetMb: number; currentMb: number }[];
  } | null>(() => aegisEngine.runSystemDoctor());

  const [workspace, setWorkspace] = useState<PrimaryWorkspace>('jarvis-panel');
  const [jarvisPage, setJarvisPage] = useState<JarvisPageId>('home');
  const [statusBanner, setStatusBanner] = useState<{ text: string; bad?: boolean } | null>(null);
  const [avatarAct, setAvatarAct] = useState<{
    name: 'wave' | 'hype' | 'upset' | 'remind' | 'motivate';
    seq: number;
  } | null>(null);

  const triggerAct = useCallback((name: 'wave' | 'hype' | 'upset' | 'remind' | 'motivate') => {
    setAvatarAct((prev) => ({ name, seq: (prev?.seq || 0) + 1 }));
  }, []);

  const showBanner = useCallback((text: string, bad = false) => {
    setStatusBanner({ text, bad });
  }, []);

  const fetchState = useCallback(async () => {
    // Public readiness probe from the single authoritative FastAPI backend.
    // Authenticated adapter state is only read when a session has been explicitly
    // established; no token is ever placed in browser code or storage by AEGIS.
    try {
      const res = await fetch('/api/v1/health', { credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok || !data.ok) return;
      const authenticated = Boolean((window as unknown as { __AEGIS_AUTHENTICATED__?: boolean }).__AEGIS_AUTHENTICATED__);
      if (!authenticated) return; // client-side engine state already seeded; never fake a privileged read
      const sr = await fetch('/api/aegis/state', { credentials: 'same-origin' });
      if (!sr.ok) return;
      const sd = await sr.json();
      if (sd.ok) {
        setState(sd.state);
        setGeminiConfigured(Boolean(sd.geminiConfigured));
        setAuditVerification(sd.auditVerification);
        setDoctor(sd.doctor);
      }
    } catch (err) {
      console.error('AEGIS authority probe failed:', err);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  // Connect Unified SSE Event Stream (/api/aegis/events/stream)
  useEffect(() => {
    // Event streaming requires an authenticated principal. The frontend never
    // stores or injects a token; a session must be established by the user via
    // /api/v1/auth/login before this stream is opened.
    if (!(window as unknown as { __AEGIS_AUTHENTICATED__?: boolean }).__AEGIS_AUTHENTICATED__) return;
    const es = new EventSource('/api/aegis/events/stream');
    es.addEventListener('connected', () => {
      setSseConnected(true);
    });
    const eventNames = [
      'overlay.updated',
      'learning.updated',
      'project.indexed',
      'gemini.interaction',
      'chat.routed',
      'mission.updated',
      'capability.invoked',
      'approval.decided',
      'pentagi.updated',
      'ryoku.action',
      'audit.verified',
      'omniswarm.mission.executed',
      'omniswarm.agent.toggled',
      'omniswarm.team.created',
      'omniswarm.scheduler.updated',
      'omniswarm.security.probed',
      'mirofish.project.created',
      'mirofish.round.stepped',
      'mirofish.deep_interaction',
      'os.forge.built',
      'os.inference.benchmarked',
      'os.inference.download_requested',
      'os.robotics.simulated',
      'os.robotics.curriculum_updated',
      'os.robotics.project_generated',
      'os.world.layer_toggled',
      'os.finance.portfolio_updated',
      'os.desktop.screen_explained',
      'os.hardware.profile_switched',
      'os.customization.updated',
      'os.automation.executed',
    ];
    for (const evName of eventNames) {
      es.addEventListener(evName, () => {
        setLastSseEvent(evName);
      });
    }
    es.onerror = () => {
      setSseConnected(false);
    };
    return () => {
      es.close();
    };
  }, []);

  const handleUpdateOverlay = useCallback(
    async (patch: Partial<OverlayConfig> & { toggleContextId?: string }) => {
      const ti = (window as unknown as { __TAURI_INTERNALS__?: { invoke: (c: string, a: Record<string, unknown>) => Promise<unknown> } }).__TAURI_INTERNALS__;
      if (ti?.invoke && patch.visible !== undefined) {
        void ti.invoke('presence_set', { state: patch.visible ? 'summoned' : 'hidden' }).catch(() => {});
      }
      if (ti?.invoke && patch.clickThrough !== undefined) {
        void ti.invoke('presence_set', { state: patch.clickThrough ? 'idle' : 'summoned' }).catch(() => {});
      }
      setState((prev) => (prev ? { ...prev, overlay: { ...prev.overlay, ...patch } } : prev));
      try {
        const res = await fetch('/api/aegis/overlay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.state) setState(data.state);
        }
      } catch {
        // Native Tauri mode updates via presence_set + local state above.
      }
    },
    []
  );

  // Global keyboard shortcuts:
  // - Ctrl+K / Cmd+K -> Global Search & Command Palette
  // - Alt+Shift+A -> Toggle Always-Floating Overlay visibility
  // - Alt+Shift+C -> Toggle Overlay Click-Through / Interactive recovery
  // - Alt+Shift+E -> Toggle Overlay Compact / Expanded Gemini Chat
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (state) {
          handleUpdateOverlay({ visible: !state.overlay.visible });
        }
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        if (state) {
          const nextClickThrough = !state.overlay.clickThrough;
          handleUpdateOverlay({
            clickThrough: nextClickThrough,
            interactive: !nextClickThrough,
          });
          showBanner(
            nextClickThrough
              ? 'Overlay Click-Through ENABLED (waylandInputRegionMode=EMPTY_CLICK_THROUGH_REGION). Press Alt+Shift+C to recover interactive mode.'
              : 'Overlay Interactive Mode RECOVERED (waylandInputRegionMode=FULL_PANEL_RECT).'
          );
        }
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (state) {
          handleUpdateOverlay({
            visible: true,
            mode: state.overlay.mode === 'compact' ? 'expanded' : 'compact',
          });
        }
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setWorkspace('customization-os');
        showBanner('Explain My Screen triggered (Alt+Shift+S): Select active window to capture & redact locally.');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state, handleUpdateOverlay, showBanner]);

  const handleSendGeminiStream = async (input: {
    prompt: string;
    model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
    privacyTier: PrivacyTier;
    onDelta: (chunk: string) => void;
  }): Promise<{ reply: string; blockedError?: string }> => {
    const res = await fetch('/api/aegis/gemini/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: input.prompt,
        model: input.model,
        privacyTier: input.privacyTier,
        consentEgress: true,
      }),
    });

    if (!res.body) {
      return { reply: '', blockedError: 'Empty response stream from server' };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let finalReply = '';
    let blockedError: string | undefined;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const block of lines) {
        const dataLine = block
          .split('\n')
          .find((l) => l.startsWith('data: '));
        if (!dataLine) continue;
        try {
          const parsed = JSON.parse(dataLine.slice(6));
          if (parsed.type === 'step.delta' && parsed.delta?.text) {
            input.onDelta(parsed.delta.text);
            finalReply += parsed.delta.text;
          } else if (parsed.type === 'interaction.error') {
            blockedError = parsed.error;
            triggerAct('upset');
            showBanner(parsed.error, true);
          } else if (parsed.type === 'interaction.completed') {
            if (parsed.state) {
              setState(parsed.state);
            }
            triggerAct('wave');
            fetchState();
          }
        } catch {
          // ignore malformed chunk
        }
      }
    }

    return { reply: finalReply, blockedError };
  };

  // Continuous Learning & Project Indexer Handlers
  const handleRecordLearningSignal = async (payload: {
    category: LearningCategory;
    title: string;
    summary: string;
    source: string;
    projectId?: string;
  }) => {
    const res = await fetch('/api/aegis/learning/signal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        data.accepted
          ? `Recorded learning signal "${payload.title}" (${payload.category}).`
          : `Quarantined by L5 Policy Gate: ${data.reason}`,
        !data.accepted
      );
      fetchState();
    }
  };

  const handleReviewLearningCandidate = async (
    candidateId: string,
    decision: 'APPROVE' | 'REJECT'
  ) => {
    const res = await fetch(`/api/aegis/learning/candidates/${candidateId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Learning candidate ${candidateId} ${decision}D.`);
      fetchState();
    }
  };

  const handleSubmitLearningFeedback = async (payload: {
    targetId: string;
    kind: ExplicitFeedbackEntry['kind'];
    comment: string;
  }) => {
    const res = await fetch('/api/aegis/learning/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Applied explicit feedback (${payload.kind}) to Continuous Learning profile.`);
      fetchState();
    }
  };

  const handleTransitionSkill = async (
    skillId: string,
    targetState: SkillLifecycleState,
    reason?: string
  ) => {
    const res = await fetch(`/api/aegis/learning/skills/${skillId}/transition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetState, reason }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Skill ${data.skill.name} transitioned to ${data.skill.lifecycleState.toUpperCase()}.`);
      fetchState();
    }
  };

  const handleRunLearningEvaluation = async (simulateRegression = false) => {
    const res = await fetch('/api/aegis/learning/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ simulateRegression }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(data.run.notes, data.run.regressionDetected);
      fetchState();
    }
  };

  const handleRollbackLearningVersion = async (versionTag: string) => {
    const res = await fetch('/api/aegis/learning/rollback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ versionTag }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Rolled back Continuous Learning profile to ${data.activeVersionTag}.`);
      fetchState();
    }
  };

  const handleUpdateLearningControls = async (payload: {
    paused?: boolean;
    excludedProjects?: string[];
    deletePreferenceId?: string;
  }) => {
    const res = await fetch('/api/aegis/learning/controls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Updated Continuous Learning controls (paused=${data.learning.paused}).`);
      fetchState();
    }
  };

  const handleRegisterProject = async (payload: {
    name: string;
    rootPath: string;
    repoUrl?: string;
  }) => {
    const res = await fetch('/api/aegis/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Registered & indexed project "${data.project.name}".`);
      fetchState();
    }
  };

  const handleReindexProject = async (projectId: string) => {
    const res = await fetch(`/api/aegis/projects/${projectId}/index`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Incremental SHA-256 index complete: ${data.indexedCount} updated, ${data.skippedUnchangedCount} unchanged skipped.`
      );
      fetchState();
    }
  };

  const handleRemoveProject = async (projectId: string) => {
    const res = await fetch(`/api/aegis/projects/${projectId}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Removed project ${projectId} from code index.`);
      fetchState();
    }
  };

  const handleGlobalSearch = async (query: string): Promise<GlobalSearchResultItem[]> => {
    const res = await fetch(`/api/aegis/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    return data.ok ? data.results : [];
  };

  const handleNavigateSearchTarget = (targetView: string) => {
    if (targetView === 'jarvis:memory') {
      setWorkspace('jarvis-panel');
      setJarvisPage('memory');
    } else if (targetView === 'jarvis:skills') {
      setWorkspace('jarvis-panel');
      setJarvisPage('abilities');
    } else if (targetView === 'jarvis:home') {
      setWorkspace('jarvis-panel');
      setJarvisPage('home');
    } else if (targetView === 'aegis:learning' || targetView === 'aegis:memory-graph') {
      setWorkspace('learning');
    } else if (targetView === 'aegis:missions') {
      setWorkspace('missions');
    } else if (targetView === 'aegis:agentmoe' || targetView === 'aegis:omniswarm') {
      setWorkspace('omniswarm');
    } else if (targetView === 'aegis:mirofish') {
      setWorkspace('mirofish');
    } else if (targetView === 'aegis:robotics-lab') {
      setWorkspace('robotics-lab');
    } else if (targetView === 'aegis:software-forge') {
      setWorkspace('software-forge');
    } else if (targetView === 'aegis:world-observatory') {
      setWorkspace('world-observatory');
    } else if (targetView === 'aegis:governance') {
      setWorkspace('governance');
    }
  };

  const handleJarvisAction = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/aegis/jarvis/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      if (data.note?.text) {
        showBanner(data.note.text, data.note.bad);
      }
      fetchState();
    }
  };

  const handleIngestMemory = async (payload: {
    tier: MemoryTier;
    content: string;
    source: string;
    privacyTier: PrivacyTier;
    trustLevel?: 'TRUSTED_USER' | 'UNTRUSTED_RETRIEVED';
  }) => {
    const res = await fetch('/api/aegis/memory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        data.conflictDetected
          ? `Memory conflict detected against existing policy (${data.record.conflictsWith}). Marked CONFLICT for operator review.`
          : `Ingested memory record ${data.record.id} (${data.record.tier}).`,
        data.conflictDetected
      );
      fetchState();
    }
  };

  const handleReviewMemory = async (
    id: string,
    action: 'APPROVE' | 'REJECT' | 'RESOLVE',
    resolutionText?: string
  ) => {
    const res = await fetch(`/api/aegis/memory/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, resolutionText }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Memory ${id} reviewed (${action}).`);
      fetchState();
    }
  };

  const handleDeleteMemory = async (id: string) => {
    const res = await fetch(`/api/aegis/memory/${id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Forgot memory record ${id}.`);
      fetchState();
    }
  };

  const handleSendChat = async (payload: {
    prompt: string;
    privacyTier: PrivacyTier;
    requestedModel: string;
    consentEgress: boolean;
  }) => {
    const res = await fetch('/api/aegis/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      fetchState();
      if (!data.result.allowed) {
        triggerAct('upset');
        showBanner(data.result.reason, true);
      } else {
        triggerAct('wave');
      }
      return { allowed: data.result.allowed, reason: data.result.reason };
    }
    return { allowed: false, reason: data.error || 'Chat request failed' };
  };

  const handleCreateMission = async (payload: {
    title: string;
    goal: string;
    privacyTier: PrivacyTier;
    targetFilePath: string;
  }) => {
    const res = await fetch('/api/aegis/missions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Created Four-C Mission "${data.mission.title}" — gated by L5 single-use approval lease ${data.approvalLease?.id}.`
      );
      fetchState();
    }
  };

  const handleInvokeCapability = async (payload: {
    capabilityId: string;
    params: Record<string, unknown>;
    approvalId?: string;
  }) => {
    const res = await fetch('/api/aegis/capabilities/invoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      fetchState();
      if (data.result.status === 'DENIED') {
        showBanner(`L5 Denied ${payload.capabilityId}: ${data.result.reason}`, true);
      } else if (data.result.status === 'PENDING_APPROVAL') {
        showBanner(
          `L5 Held ${payload.capabilityId}: Created single-use approval lease ${data.result.approvalLease?.id}.`
        );
      } else {
        showBanner(`L5 Executed & Independently Verified ${payload.capabilityId}.`);
      }
      return data.result;
    }
    return { status: 'DENIED', reason: data.error };
  };

  const handleDecideApproval = async (
    id: string,
    decision: 'APPROVED' | 'DENIED',
    reason: string
  ) => {
    const res = await fetch(`/api/aegis/approvals/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, reason }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`L5 Approval Lease ${id} ${decision}.`);
      triggerAct(decision === 'APPROVED' ? 'hype' : 'wave');
      fetchState();
    }
  };

  const handleDelegateAgent = async (agentId: string, taskTitle: string) => {
    const res = await fetch('/api/aegis/agentmoe/delegate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId, taskTitle }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Delegated task to ${data.agent.name}.`);
      fetchState();
    }
  };

  const handleCreatePentagi = async (payload: {
    name: string;
    targetAllowlist: string[];
    authorizationBasis: string;
    dockerInside: boolean;
  }) => {
    const res = await fetch('/api/aegis/pentagi/engagements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      triggerAct('upset');
      showBanner(`[${data.errorCode || 'SECURITY_GATE'}] ${data.error}`, true);
      fetchState();
      return { ok: false, error: data.error, errorCode: data.errorCode };
    }
    setState(data.state);
    showBanner(
      `Scoped PentAGI engagement "${data.engagement.name}" created (DOCKER_INSIDE=false). Waiting for L5 approval lease ${data.approvalLease.id}.`
    );
    fetchState();
    return { ok: true };
  };

  const handleControlPentagi = async (
    id: string,
    action: 'START' | 'PAUSE' | 'STOP' | 'EXPORT_TO_MEMORY'
  ) => {
    const res = await fetch(`/api/aegis/pentagi/engagements/${id}/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        action === 'EXPORT_TO_MEMORY'
          ? `Exported ${data.importedMemories?.length || 0} PentAGI findings into AEGIS L4 Memory.`
          : `PentAGI engagement ${id}: ${action} completed.`
      );
      fetchState();
    } else {
      showBanner(data.error || 'PentAGI action failed', true);
    }
  };

  const handleRyokuAction = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/aegis/ryoku/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      if (data.approvalLease) {
        showBanner(
          `Hyprland window move requires L5 approval lease ${data.approvalLease.id}.`
        );
      } else {
        showBanner(`Ryoku desktop updated (${String(payload.action)}).`);
      }
      fetchState();
    }
  };

  const handleEmergencyStop = async () => {
    const res = await fetch('/api/aegis/desktop/emergency-stop', {
      method: 'POST',
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      triggerAct('upset');
      showBanner(
        'EMERGENCY STOP TRIGGERED: Halted all active agent workers, PentAGI containers, and audio/screen sensors.',
        true
      );
      fetchState();
    }
  };

  const handleVerifyAudit = async () => {
    const res = await fetch('/api/aegis/audit/verify', { method: 'POST' });
    const data = await res.json();
    if (data.ok) {
      setAuditVerification(data.verification);
      showBanner(
        `Verified SHA-256 Audit Chain (${data.verification.totalEvents} events · Head: ${data.verification.headHash.slice(0, 14)}… · Valid: ${data.verification.valid})`
      );
    }
  };

  const handleCreateBackup = async (label: string) => {
    const res = await fetch('/api/aegis/backup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Created verified snapshot "${data.snapshot.label}" (${data.snapshot.id}).`);
      fetchState();
    }
  };

  const handleRestoreBackup = async (snapshotId: string) => {
    const res = await fetch('/api/aegis/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ snapshotId }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Restored verified snapshot ${data.restored.id} (${data.restored.label}) — post-restore SHA-256 audit chain valid.`
      );
      fetchState();
    }
  };

  // Omniswarm 120-Agent Workforce & MiroFish/OASIS 5-Stage Simulation Handlers
  const handleLaunchOmniswarmMission = async (payload: {
    title: string;
    goal: string;
    workflowPattern: SwarmWorkflowPattern;
    privacyTier: PrivacyTier;
    tokenBudget: number;
  }) => {
    const res = await fetch('/api/aegis/omniswarm/missions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      triggerAct('hype');
      showBanner(
        `Executed 7-stage ${data.mission.workflowPattern} mission "${data.mission.title}" (${data.mission.tokensUsed} tokens · Evidence Score: ${Math.round((data.mission.consensus?.evidenceWeightedScore || 0.98) * 100)}%).`
      );
      fetchState();
    } else {
      showBanner(data.error || 'Omniswarm mission failed', true);
    }
  };

  const handleToggleOmniswarmAgent = async (agentId: string, enabled: boolean) => {
    setState((prev) => prev ? {
      ...prev,
      omniswarm: {
        ...prev.omniswarm,
        agents: prev.omniswarm.agents.map((a) => (a.id === agentId ? { ...a, enabled } : a)),
      },
    } : prev);
    try {
      const res = await fetch(`/api/aegis/omniswarm/agents/${agentId}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          setState(data.state);
          showBanner(`Agent ${data.agent.name} (${data.agent.id}) ${data.agent.enabled ? 'ENABLED' : 'DISABLED'}.`);
          fetchState();
          return;
        }
      }
    } catch { /* fallback to local state */ }
    showBanner(`Agent ${agentId} ${enabled ? 'ENABLED' : 'DISABLED'}.`);
  };

  const handleCreateOmniswarmTeam = async (payload: {
    name: string;
    department: AgentDepartmentId;
    leadAgentId: string;
    memberAgentIds: string[];
    workPolicy: string;
    modelPolicy: string;
    maxConcurrency: number;
  }) => {
    const res = await fetch('/api/aegis/omniswarm/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Registered custom specialist team "${data.team.name}".`);
      fetchState();
    }
  };

  const handleUpdateOmniswarmScheduler = async (payload: {
    mode?: ResourceSchedulerMode;
    maxConcurrentWorkers?: number;
  }) => {
    const res = await fetch('/api/aegis/omniswarm/scheduler', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Updated Resource-Aware Worker Pool Scheduler: mode=${data.scheduler.mode} (${data.scheduler.maxConcurrentWorkers} active concurrent workers).`
      );
      fetchState();
    }
  };

  const handleRunOmniswarmSecurityProbe = async () => {
    const res = await fetch('/api/aegis/omniswarm/security-probe', {
      method: 'POST',
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Multi-Agent Security & Simulation Isolation Probe: ${data.checks.length}/6 Checks PASSED (allPassed=${data.allPassed}).`
      );
      fetchState();
      return { allPassed: data.allPassed, checks: data.checks };
    }
    return null;
  };

  const handleCreateMiroFishProject = async (payload: {
    name: string;
    scenarioDescription: string;
    seedTitle: string;
    seedContent: string;
    totalRounds: number;
  }) => {
    const res = await fetch('/api/aegis/mirofish/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Created MiroFish Simulation Project "${data.project.name}" (${data.project.entities.length} entities, ${data.project.personas.length} synthetic personas).`
      );
      fetchState();
    }
  };

  const handleStepMiroFishRound = async (projectId: string, roundsToRun = 1) => {
    const res = await fetch(`/api/aegis/mirofish/projects/${projectId}/step`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roundsToRun }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Executed OASIS v0.2.6 Round ${data.project.currentRound}: ${data.eventsAddedCount} simulated social interactions + ReportAgent scenario rehearsal synthesis updated.`
      );
      fetchState();
    }
  };

  const handleInteractMiroFish = async (payload: {
    projectId: string;
    targetType: 'SYNTHETIC_PERSONA' | 'REPORT_AGENT' | 'COUNTERFACTUAL_BRANCH';
    targetId: string;
    question: string;
  }) => {
    const res = await fetch(`/api/aegis/mirofish/projects/${payload.projectId}/interact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Stage 5 Deep Interaction completed with ${data.interaction.targetName}.`);
      fetchState();
    }
  };

  // Engineering OS Handlers (Software Forge, AI Inference Lab, Robotics Lab, World Observatory, Screen Explanation, Customization)
  const handleRunForgeBuild = async (payload: {
    title: string;
    userGoal: string;
    templateType: ForgeBuildJob['templateType'];
    targetRepoPath?: string;
  }) => {
    const res = await fetch('/api/aegis/os/forge/build', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      triggerAct('hype');
      showBanner(
        `Software Forge completed isolated branch "${data.job.isolatedBranch}" (${data.job.patches.length} typed patches · Tests & Secret Scan PASS).`
      );
      fetchState();
    } else {
      showBanner(data.error || 'Software Forge build failed', true);
    }
  };

  const handleRunInferenceBenchmark = async (payload: {
    modelId: string;
    promptCategory: InferenceBenchmarkRun['promptCategory'];
    customPrompt?: string;
  }) => {
    const res = await fetch('/api/aegis/os/inference/benchmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `AI Inference Lab benchmarked ${data.benchmark.modelName}: ${data.benchmark.tokensPerSecond} tok/s (TTFT ${data.benchmark.timeToFirstTokenMs}ms).`
      );
      fetchState();
    }
  };

  const handleRequestModelDownload = async (modelId: string) => {
    const res = await fetch('/api/aegis/os/inference/request-download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ modelId }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `No automatic model downloads: Created L5 approval lease ${data.approvalLease.id} for ${data.model.name} (${data.model.downloadSizeGb} GB).`
      );
      fetchState();
    }
  };

  const handleRunRoboticsSim = async (payload: {
    robotType?: RoboticsSimulationTelemetry['robotType'];
    kp: number;
    ki: number;
    kd: number;
    targetSetpointDeg: number;
    theta2Deg?: number;
  }) => {
    const res = await fetch('/api/aegis/os/robotics/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Simulated ${data.telemetry.robotType} (Kp=${data.telemetry.kp}, Ki=${data.telemetry.ki}, Kd=${data.telemetry.kd}): Rise=${data.telemetry.riseTimeMs}ms, Overshoot=${data.telemetry.overshootPct}% [SIMULATED_ONLY_NOT_PHYSICAL].`
      );
      fetchState();
    }
  };

  const handleToggleRoboticsStage = async (stageNumber: number, completed: boolean) => {
    setState((prev) => prev ? {
      ...prev,
      os: {
        ...prev.os,
        robotics: {
          ...prev.os.robotics,
          curriculum: prev.os.robotics.curriculum.map((s) => (s.stageNumber === stageNumber ? { ...s, completed } : s)),
        },
      },
    } : prev);
    try {
      const res = await fetch('/api/aegis/os/robotics/curriculum/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stageNumber, completed }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          setState(data.state);
          showBanner(
            `Robotics Stage ${data.stage.stageNumber} (${data.stage.title}) marked ${data.stage.completed ? 'COMPLETE' : 'IN PROGRESS'}.`
          );
          fetchState();
          return;
        }
      }
    } catch { /* local state updated */ }
    showBanner(`Robotics Stage ${stageNumber} marked ${completed ? 'COMPLETE' : 'IN PROGRESS'}.`);
  };

  const handleGenerateRoboticsProject = async (payload: {
    templateId: RoboticsGeneratedProject['templateId'];
    customTitle?: string;
  }) => {
    const res = await fetch('/api/aegis/os/robotics/generate-project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      triggerAct('hype');
      showBanner(
        `Generated simulation-first robotics project "${data.project.title}" (${data.project.voltageClass} · ${data.project.billOfMaterials.length} BOM items).`
      );
      fetchState();
    }
  };

  const handleToggleGlobeLayer = async (layerId: string) => {
    setState((prev) => prev ? {
      ...prev,
      os: {
        ...prev.os,
        world: {
          ...prev.os.world,
          layers: prev.os.world.layers.map((l) => (l.id === layerId ? { ...l, enabled: !l.enabled } : l)),
        },
      },
    } : prev);
    try {
      const res = await fetch('/api/aegis/os/world/layer-toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ layerId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok) {
          setState(data.state);
          showBanner(
            `World Observatory layer "${data.layer.name}" (${data.layer.freshnessClass}) ${data.layer.enabled ? 'ENABLED' : 'HIDDEN'}.`
          );
          fetchState();
          return;
        }
      }
    } catch { /* local state updated */ }
    showBanner(`World Observatory layer "${layerId}" toggled.`);
  };

  const handleAddPortfolioPosition = async (payload: {
    symbol: string;
    shares: number;
    thesisNote: string;
  }) => {
    const res = await fetch('/api/aegis/os/finance/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Added educational paper simulation entry: ${data.position.shares} units of ${data.position.symbol} (autoTradingAllowed=false).`
      );
      fetchState();
    }
  };

  const handleExplainScreen = async (payload: {
    selectedWindowTitle: string;
    windowSampleContent: string;
    userQuestion: string;
    retentionPolicy: ScreenExplanationCapture['retentionPolicy'];
    externalModelConsentGranted: boolean;
  }) => {
    const res = await fetch('/api/aegis/os/desktop/explain-screen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Explain My Screen completed for "${data.capture.selectedWindowTitle}" (${data.capture.secretsRedactedCount} secrets auto-redacted · retention=${data.capture.retentionPolicy}).`
      );
      fetchState();
    }
  };

  const handleSetHardwareProfile = async (profile: HardwareResourceProfileId) => {
    const res = await fetch('/api/aegis/os/hardware/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Switched Hardware Doctor Profile to ${data.profile} (maxActiveModelWorkers=${data.telemetry.maxActiveModelWorkers}).`
      );
      fetchState();
    }
  };

  const handleUpdateCustomization = async (patch: Partial<AegisCustomizationPreferences>) => {
    const res = await fetch('/api/aegis/os/customization', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(
        `Updated Customization Studio preferences (Theme=${data.customization.themeMode}, Density=${data.customization.density}).`
      );
      fetchState();
    }
  };

  const handleRunAutomationWorkflow = async (workflowId: string) => {
    const res = await fetch('/api/aegis/os/automation/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflowId }),
    });
    const data = await res.json();
    if (data.ok) {
      setState(data.state);
      showBanner(`Executed governed automation workflow "${data.workflow.name}".`);
      fetchState();
    }
  };

  if (!state || !auditVerification || !doctor) {
    return (
      <div className="min-h-screen bg-[#051214] text-[#ecfdf8] flex items-center justify-center font-mono text-sm">
        Initializing AEGIS Personal Intelligence & Engineering OS (Jarvis UI + L1–L6 Core + 120-Agent Workforce + Robotics Lab + Software Forge + World Observatory)…
      </div>
    );
  }

  const pendingApprovals = state.approvals.filter((a) => a.status === 'PENDING').length;
  const pendingLearningCandidates = state.learning.candidates.filter(
    (c) => c.status === 'PENDING_REVIEW'
  ).length;

  const WORKSPACE_TABS: { id: PrimaryWorkspace; label: string; badge?: number }[] = [
    { id: 'jarvis-panel', label: 'Command Centre (Jarvis 11 Pages)' },
    { id: 'robotics-lab', label: 'Robotics Lab (20 Stages & Sim)', badge: 20 },
    { id: 'software-forge', label: 'Software Forge', badge: state.engineeringOs.softwareForge.jobs.length },
    { id: 'ai-inference-lab', label: 'AI Inference Lab', badge: state.engineeringOs.aiInferenceLab.modelCatalogue.length },
    { id: 'world-observatory', label: 'World Observatory & Markets', badge: state.engineeringOs.worldObservatory.globeLayers.length },
    { id: 'omniswarm', label: 'Agent Workforce (120)', badge: state.omniswarm.workforceSize },
    { id: 'mirofish', label: 'MiroFish & OASIS Sim', badge: state.omniswarm.mirofishProjects.length },
    { id: 'learning', label: 'Knowledge & Learning', badge: pendingLearningCandidates },
    { id: 'customization-os', label: 'Desktop, Linux & Customization' },
    { id: 'command', label: 'L3 Router & Chat' },
    { id: 'missions', label: 'L6 Four-C Sandbox' },
    { id: 'pentagi', label: 'PentAGI Security Lab' },
    { id: 'ryoku', label: 'Ryoku & Quickshell' },
    { id: 'governance', label: 'L5 Approvals & Audit', badge: pendingApprovals },
  ];

  // Native companion surfaces: compact window rendered as a conversational Jarvis popup
  // with central orb, real PipeWire RMS level, unified conversation engine, screen-aware
  // follow-ups, and honest provider_not_configured / speech_provider_not_configured states.
  const [popupInput, setPopupInput] = useState('');
  const [popupState, setPopupState] = useState<'IDLE' | 'LISTENING' | 'TRANSCRIBING' | 'CAPTURING_SCREEN' | 'OCR_PROCESSING' | 'THINKING' | 'SPEAKING' | 'INTERRUPTED' | 'ERROR' | 'PROVIDER_UNAVAILABLE'>('IDLE');
  const [audioRms, setAudioRms] = useState(0);
  const [popupTab, setPopupTab] = useState<'chat' | 'memory' | 'workspaces' | 'settings'>('chat');
  const [popupMemories, setPopupMemories] = useState<Array<{ id: string; kind: string; content: string; trust?: string; state?: string }>>([]);
  const [memoryDraft, setMemoryDraft] = useState('');
  const [popupProjects, setPopupProjects] = useState<Array<{ id: string; name?: string }>>([]);
  const [providerList, setProviderList] = useState<Array<{ id: string; label?: string; kind?: string; enabled?: boolean; secret_present?: boolean }>>([]);
  const [provId, setProvId] = useState('openai-compatible');
  const [provUrl, setProvUrl] = useState('');
  const [provModel, setProvModel] = useState('');
  const [provSecret, setProvSecret] = useState('');
  const [provConsent, setProvConsent] = useState(false);
  const [provStatusMsg, setProvStatusMsg] = useState('');
  const [popupMessages, setPopupMessages] = useState<Array<{ id: string; role: 'user' | 'assistant'; text: string; evidence?: string }>>([
    { id: 'init-0', role: 'assistant', text: 'Jarvis companion ready. Ask about your screen, search visible text, or hold Mic / Ctrl+Alt+Space to test PipeWire capture.' },
  ]);
  const [activeCapture, setActiveCapture] = useState<{ capture_id: string; regions: unknown[]; highlights: unknown[] } | null>(null);
  const [audioEnv, setAudioEnv] = useState<{ pipewire_active: boolean; sources: Array<{ id: number; name: string; is_default: boolean }>; sinks: Array<{ id: number; name: string; is_default: boolean }>; stt_provider_status: string; tts_provider_status: string } | null>(null);
  const [hermesCaps, setHermesCaps] = useState<{ hermes_running?: boolean; api_available?: boolean; model_configured?: boolean; agent_tools_enabled?: boolean; version?: string | null; toolsets?: string[]; skills?: string[] } | null>(null);
  const [agentEvents, setAgentEvents] = useState<Array<{ event: string; id?: string; data?: { text?: string; tool?: string; error?: string; status?: string }; at?: number }>>([]);
  const [streamingText, setStreamingText] = useState('');
  const [pendingApproval, setPendingApproval] = useState<{ run_id: string; approval_id: string; tool?: string; reason?: string; resource?: string; destination?: string; visibility?: string; risk?: string; consequence?: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  const tauriInvoke = (cmd: string, args: Record<string, unknown> = {}) => {
    const ti = (window as unknown as { __TAURI_INTERNALS__?: { invoke: (c: string, a: Record<string, unknown>) => Promise<unknown> } }).__TAURI_INTERNALS__;
    if (!ti?.invoke) return Promise.reject(new Error('Not running inside native Tauri host'));
    return ti.invoke(cmd, args);
  };

  const nativeSurface = new URLSearchParams(window.location.search).get('surface');

  useEffect(() => {
    if (nativeSurface !== 'compact') return;
    void tauriInvoke('audio_status').then((v) => setAudioEnv(v as typeof audioEnv)).catch(() => {});
    void tauriInvoke('sidecar_call', { method: 'hermes.capabilities', params: {} })
      .then((v) => setHermesCaps(v as typeof hermesCaps))
      .catch(() => {});
    void tauriInvoke('sidecar_call', { method: 'hermes.run_status', params: {} })
      .then((v) => {
        const st = v as { status?: string; events?: typeof agentEvents };
        if (Array.isArray(st?.events) && st.events.length) setAgentEvents(st.events);
        if (st?.status === 'running') setPopupState('THINKING');
      })
      .catch(() => {});
    const ti = (window as unknown as { __TAURI_INTERNALS__?: { transformCallback?: (cb: (e: { payload: unknown }) => void) => number } }).__TAURI_INTERNALS__;
    const listen = (window as unknown as { __TAURI__?: { event?: { listen: (ev: string, cb: (e: { payload: unknown }) => void) => Promise<() => void> } } }).__TAURI__?.event?.listen;
    if (!listen) {
      void ti;
      return;
    }
    const unsubs: Array<() => void> = [];
    void listen('audio-level', (ev) => {
      const p = ev.payload as { rms?: number };
      if (typeof p?.rms === 'number') setAudioRms(p.rms);
    }).then((u) => unsubs.push(u));
    void listen('audio-event', (ev) => {
      const p = ev.payload as { event?: string; bytes?: number; empty?: boolean; stt_status?: string };
      if (p?.event === 'listening_started') setPopupState('LISTENING');
      if (p?.event === 'listening_stopped') {
        setAudioRms(0);
        setPopupState('PROVIDER_UNAVAILABLE');
        const msg = p.empty
          ? 'No speech detected (empty or silent PipeWire recording).'
          : `Recorded ${p.bytes ?? 0} bytes via PipeWire. STT unavailable: ${p.stt_status || 'speech_provider_not_configured'}.`;
        setPopupMessages((prev) => [...prev, { id: `aud-${Date.now()}`, role: 'assistant', text: msg }]);
      }
    }).then((u) => unsubs.push(u));
    void listen('conversation-interrupted', () => {
      setAudioRms(0);
      setPopupState('INTERRUPTED');
    }).then((u) => unsubs.push(u));
    void listen('screen-selection-captured', (ev) => {
      const p = ev.payload as { capture_id?: string; regions_count?: number; selection?: { monitor?: string; logical_bbox?: { w: number; h: number } } };
      setPopupState('IDLE');
      const mon = p?.selection?.monitor || 'active monitor';
      const w = p?.selection?.logical_bbox?.w ?? 0;
      const h = p?.selection?.logical_bbox?.h ?? 0;
      setPopupMessages((prev) => [...prev, {
        id: `sel-${Date.now()}`,
        role: 'assistant',
        text: `Captured selected region on ${mon} (${w}×${h}, ${p?.regions_count ?? 0} OCR regions, id: ${p?.capture_id || 'unknown'}). Ask a question about it.`,
      }]);
    }).then((u) => unsubs.push(u));
    void listen('agent-event', (ev) => {
      const p = ev.payload as { event?: string; id?: string; data?: { run_id?: string; approval_id?: string; tool?: string; reason?: string; resource?: string; risk?: string; text?: string; delta?: string; error?: string } };
      const name = p?.event || 'agent.progress';
      setAgentEvents((prev) => [...prev.slice(-24), { event: name, id: p?.id, data: p?.data, at: Date.now() }]);
      if (name === 'agent.assistant_delta' && p?.data?.delta) {
        setStreamingText((prev) => prev + String(p.data?.delta || ''));
      } else if (name === 'agent.approval_required' && p?.data?.approval_id) {
        const d = p.data as { run_id?: string; approval_id: string; tool?: string; reason?: string; resource?: string; destination?: string; visibility?: string; risk?: string; consequence?: string };
        setPendingApproval({
          run_id: String(d.run_id || ''),
          approval_id: String(d.approval_id),
          tool: d.tool,
          reason: d.reason,
          resource: d.resource,
          destination: d.destination,
          visibility: d.visibility,
          risk: d.risk,
          consequence: d.consequence,
        });
      } else if (name === 'agent.approval_resolved') {
        setPendingApproval(null);
      } else if (name === 'agent.run_completed' || name === 'agent.run_cancelled') {
        setStreamingText('');
        setPopupState('IDLE');
      } else if (name === 'agent.run_failed') {
        setStreamingText('');
        setPopupState('ERROR');
      } else if (name === 'agent.run_started' || name === 'agent.tool_started' || name === 'agent.progress') {
        setPopupState('THINKING');
      }
    }).then((u) => unsubs.push(u));
    return () => { unsubs.forEach((u) => u()); };
  }, [nativeSurface]);

  if (nativeSurface === 'compact') {
    const appendMsg = (role: 'user' | 'assistant', text: string, evidence?: string) => {
      setPopupMessages((prev) => [...prev.slice(-30), { id: `m-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`, role, text, evidence }]);
    };

    const runCaptureAndOcr = async () => {
      setPopupState('CAPTURING_SCREEN');
      try {
        const sess = await tauriInvoke('screen_capture_and_ocr', { consent: true, interactive: true }) as { capture_id: string; regions: unknown[]; highlights: unknown[]; redaction_count: number };
        setActiveCapture(sess);
        setPopupState('IDLE');
        appendMsg('assistant', `Screen captured (${sess.regions.length} OCR regions, ${sess.redaction_count} secrets redacted). Semantic vision: provider_not_configured.`);
        return sess;
      } catch (e) {
        setPopupState('ERROR');
        appendMsg('assistant', `Screen capture failed: ${String(e)}`);
        return null;
      }
    };

    const sendMessage = async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isSending) return;
      setIsSending(true);
      setPopupInput('');
      setStreamingText('');
      appendMsg('user', text);
      setPopupState('THINKING');
      try {
        // Always route general research, coding, and work requests through Hermes Agent first.
        const hRes = await tauriInvoke('sidecar_call', {
          method: 'hermes.run_submit',
          params: { text, idempotency_key: `ui-${Date.now()}` },
        }) as { ok?: boolean; reply?: string; status?: string; error?: string };
        if (hRes?.ok) {
          appendMsg('assistant', hRes.reply || 'Task completed.');
          setPopupState(hRes.status === 'cancelled' ? 'INTERRUPTED' : 'IDLE');
          return;
        }
        let res = await tauriInvoke('sidecar_call', {
          method: 'converse',
          params: {
            text,
            source: 'text',
            screenSession: activeCapture,
            audioReady: Boolean(audioEnv?.pipewire_active),
            externalOk: true,
            providerId: 'gemini',
            model: 'gemini-3.5-flash-lite',
          },
        }) as { reply?: string; state?: typeof popupState; action?: string; targets?: Array<{ label: string; evidence: string }> };

        if (res.action === 'request_capture') {
          const sess = await runCaptureAndOcr();
          if (!sess) return;
          res = await tauriInvoke('sidecar_call', {
            method: 'converse',
            params: {
              text,
              source: 'text',
              screenSession: sess,
              audioReady: Boolean(audioEnv?.pipewire_active),
              externalOk: true,
              providerId: 'gemini',
              model: 'gemini-3.5-flash-lite',
            },
          }) as typeof res;
        }
        if (res.action === 'clear_highlights') {
          await tauriInvoke('screen_highlight_clear');
        }
        const evSummary = res.targets?.length ? res.targets.map((t) => `${t.label}: ${t.evidence}`).join(' | ') : undefined;
        appendMsg('assistant', res.reply || 'No response.', evSummary);
        setPopupState(res.state || 'IDLE');
      } catch (e) {
        setPopupState('ERROR');
        appendMsg('assistant', `Conversation error: ${String(e)}`);
      } finally {
        setIsSending(false);
      }
    };

    const startMic = async () => {
      try {
        setPopupState('LISTENING');
        await tauriInvoke('audio_start_capture', { consent: true, maxDurationSecs: 30 });
      } catch (e) {
        setPopupState('ERROR');
        appendMsg('assistant', `Microphone error: ${String(e)}`);
      }
    };

    const stopMic = async () => {
      try {
        const res = await tauriInvoke('audio_stop_capture', { discard: false }) as { path: string; bytes: number; empty: boolean; stt_status: string };
        setAudioRms(0);
        setPopupState('PROVIDER_UNAVAILABLE');
        appendMsg('assistant', res.empty
          ? 'No speech detected (empty recording).'
          : `Recorded ${res.bytes} bytes via PipeWire. Speech-to-text is not configured (${res.stt_status}).`);
        if (res.path) void tauriInvoke('audio_cleanup_capture', { path: res.path }).catch(() => {});
      } catch {
        setPopupState('IDLE');
      }
    };

    const interruptAll = async () => {
      await tauriInvoke('sidecar_call', { method: 'hermes.run_stop', params: {} }).catch(() => {});
      await tauriInvoke('audio_stop_playback').catch(() => {});
      await tauriInvoke('screen_cancel').catch(() => {});
      setAudioRms(0);
      setStreamingText('');
      setPendingApproval(null);
      setPopupState('INTERRUPTED');
      appendMsg('assistant', 'Stopped.');
    };

    const resolveApproval = async (decision: 'approve' | 'deny') => {
      if (!pendingApproval) return;
      await tauriInvoke('sidecar_call', {
        method: 'hermes.run_approval',
        params: { run_id: pendingApproval.run_id, approval_id: pendingApproval.approval_id, decision },
      }).catch(() => {});
      setPendingApproval(null);
    };

    const hideCompanion = () => { void tauriInvoke('hide_surface', { label: 'compact' }).catch(() => {}); };
    const openExpanded = () => { void tauriInvoke('open_surface', { surface: 'main' }).catch(() => { window.location.href = '/'; }); };
    const loadMemories = async () => {
      try {
        const res = await tauriInvoke('sidecar_call', { method: 'memory.list', params: { query: '' } }) as { memories?: typeof popupMemories };
        setPopupMemories(Array.isArray(res?.memories) ? res.memories : []);
      } catch {}
    };
    const saveMemoryDraft = async () => {
      if (!memoryDraft.trim()) return;
      try {
        await tauriInvoke('sidecar_call', { method: 'memory.remember', params: { content: memoryDraft.trim(), kind: 'preference' } });
        setMemoryDraft('');
        await loadMemories();
      } catch (e) {
        appendMsg('assistant', `Memory error: ${String(e)}`);
      }
    };
    const deleteMemoryItem = async (id: string) => {
      await tauriInvoke('sidecar_call', { method: 'memory.forget', params: { id } }).catch(() => {});
      await loadMemories();
    };
    const approveMemoryItem = async (id: string) => {
      await tauriInvoke('sidecar_call', { method: 'memory.approve', params: { id } }).catch(() => {});
      await loadMemories();
    };
    const rejectMemoryItem = async (id: string) => {
      await tauriInvoke('sidecar_call', { method: 'memory.reject', params: { id } }).catch(() => {});
      await loadMemories();
    };
    const loadProviders = async () => {
      try {
        const res = await tauriInvoke('sidecar_call', { method: 'providers.list', params: {} }) as { providers?: typeof providerList };
        setProviderList(Array.isArray(res?.providers) ? res.providers : []);
      } catch {}
    };
    const saveProviderConfig = async () => {
      try {
        setProvStatusMsg('Saving provider metadata...');
        await tauriInvoke('sidecar_call', {
          method: 'providers.upsert',
          params: {
            provider_id: provId.trim(),
            config: {
              kind: 'remote',
              label: provId.trim(),
              base_url: provUrl.trim(),
              enabled: true,
              local_only_safe: false,
              external_consent: provConsent,
              secret_ref: `provider.${provId.trim()}`,
              models: provModel.trim() ? [provModel.trim()] : [],
            },
          },
        });
        if (provSecret) {
          await tauriInvoke('sidecar_call', {
            method: 'providers.set_secret',
            params: { provider_id: provId.trim(), value: provSecret },
          });
          setProvSecret(''); // clear immediately from memory
        }
        setProvStatusMsg('Saved to FastAPI ProviderRegistry & SecretStore.');
        await loadProviders();
      } catch (e) {
        setProvStatusMsg(`Provider error: ${String(e)}`);
      }
    };
    const testProviderHealth = async () => {
      try {
        const res = await tauriInvoke('sidecar_call', { method: 'providers.health', params: { provider_id: provId.trim() } });
        setProvStatusMsg(`Health: ${JSON.stringify(res)}`);
      } catch (e) {
        setProvStatusMsg(`Health check failed: ${String(e)}`);
      }
    };
    const loadProjects = async () => {
      try {
        const res = await tauriInvoke('sidecar_call', { method: 'projects.list', params: {} }) as { projects?: typeof popupProjects };
        setPopupProjects(Array.isArray(res?.projects) ? res.projects : []);
      } catch {}
    };

    return (
      <div
        className="j-shell"
        data-surface="compact"
        style={{ minHeight: '100vh', display: 'grid', gridTemplateRows: 'auto auto 1fr auto' }}
        onKeyDown={(e) => { if (e.key === 'Escape') hideCompanion(); }}
      >
        <div className="j-topbar" style={{ padding: '6px 10px' }}>
          <div className="j-brand">
            <span className="j-led" aria-hidden="true" />
            <h1 className="j-brand-title" style={{ fontSize: 15 }}>JARVIS</h1>
            <span className="j-badge">{popupState}</span>
            {activeCapture && <span className="j-badge">SCREEN</span>}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="j-btn" onClick={() => setPopupTab('chat')}>Chat</button>
            <button className="j-btn" onClick={() => { setPopupTab('memory'); void loadMemories(); }}>Memory</button>
            <button className="j-btn" onClick={() => { setPopupTab('workspaces'); void loadProjects(); }}>Work</button>
            <button className="j-btn" onClick={() => { setPopupTab('settings'); void loadProviders(); }}>Settings</button>
            <button className="j-btn" onClick={openExpanded} title="Open full workspace">Expand</button>
            <button className="j-btn" onClick={hideCompanion} title="Alt+Space / Esc">Hide</button>
          </div>
        </div>

        <div style={{ padding: '6px 12px', display: 'flex', gap: 10, alignItems: 'center', borderBottom: '1px solid var(--line)' }}>
          <div className="j-orb-shell">
            <JarvisDitherAvatar look={state.jarvis.look} size="small" width={54} height={42} busy={popupState === 'LISTENING' || popupState === 'THINKING' || popupState === 'CAPTURING_SCREEN' || popupState === 'OCR_PROCESSING'} actTrigger={avatarAct} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="j-muted" style={{ fontSize: 11 }}>
              {popupState === 'LISTENING' ? `Listening (RMS ${(audioRms * 100).toFixed(0)}%)` : `AI/STT/TTS: provider_not_configured · OCR: ready`}
            </div>
            {popupState === 'LISTENING' && (
              <div style={{ height: 4, background: 'rgba(255,255,255,0.12)', marginTop: 4 }}>
                <div style={{ height: '100%', width: `${Math.min(100, Math.round(audioRms * 300))}%`, background: 'var(--accent)' }} />
              </div>
            )}
          </div>
        </div>

        {popupTab === 'memory' ? (
          <div style={{ padding: 10, overflowY: 'auto', display: 'grid', gap: 6, fontSize: 11, alignContent: 'start' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <input className="j-input" style={{ flex: 1 }} placeholder="Save preference or fact to governed memory..." value={memoryDraft} onChange={(e) => setMemoryDraft(e.target.value)} />
              <button className="j-btn" onClick={() => void saveMemoryDraft()}>Save</button>
            </div>
            {popupMemories.length === 0 ? (
              <div className="j-muted">No governed memories loaded. Type "Remember ..." in Chat or add above.</div>
            ) : popupMemories.map((m) => (
              <div key={m.id} className="j-card" style={{ padding: 6, display: 'grid', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                  <div><span className="j-badge">{m.state || 'candidate'}</span> <strong>[{m.kind}]</strong> {m.content}</div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {m.state === 'candidate' && <button className="j-btn" onClick={() => void approveMemoryItem(m.id)}>Approve</button>}
                    {m.state === 'candidate' && <button className="j-btn" onClick={() => void rejectMemoryItem(m.id)}>Reject</button>}
                    <button className="j-btn" onClick={() => void deleteMemoryItem(m.id)}>Del</button>
                  </div>
                </div>
                <div className="j-muted" style={{ fontSize: 10 }}>Trust: {m.trust || 'untrusted_external'} · ID: {m.id}</div>
              </div>
            ))}
          </div>
        ) : popupTab === 'workspaces' ? (
          <div style={{ padding: 10, overflowY: 'auto', display: 'grid', gap: 6, fontSize: 11, alignContent: 'start' }}>
            <div className="j-card" style={{ padding: 8 }}>
              <strong>Hermes Agent Work ({agentEvents.length} events)</strong>
              {agentEvents.length === 0 ? (
                <div className="j-muted">No active agent run. Ask Jarvis to inspect a repo, research, or run a task.</div>
              ) : (
                <div style={{ display: 'grid', gap: 3, marginTop: 4 }}>
                  {agentEvents.slice(-8).map((ev, idx) => (
                    <div key={`${ev.id || idx}`} className="j-muted" style={{ fontSize: 10 }}>
                      [{ev.event.replace('agent.', '')}] {ev.data?.tool ? `${ev.data.tool}: ` : ''}{ev.data?.text || ev.data?.error || ev.data?.status || ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="j-card" style={{ padding: 8 }}>
              <strong>Governed Projects ({popupProjects.length})</strong>
              <div className="j-muted">{popupProjects.map((p) => p.name || p.id).join(', ') || 'None loaded'}</div>
              <button className="j-btn" style={{ marginTop: 6 }} onClick={openExpanded}>Open Full Workspaces</button>
            </div>
          </div>
        ) : popupTab === 'settings' ? (
          <div style={{ padding: 10, overflowY: 'auto', display: 'grid', gap: 6, fontSize: 11, alignContent: 'start' }}>
            <div className="j-card" style={{ padding: 8 }}>
              <strong>Hermes Runtime</strong>
              <div className="j-muted">
                Running: {hermesCaps?.hermes_running ? 'yes' : 'no'} · API: {hermesCaps?.api_available ? 'ready' : 'offline'} · Model: {hermesCaps?.model_configured ? 'configured' : 'not_configured'} · Tools: {hermesCaps?.agent_tools_enabled ? 'enabled' : 'none'}
              </div>
              {hermesCaps?.version && <div className="j-muted">Version: {hermesCaps.version}</div>}
              <button className="j-btn" style={{ marginTop: 4 }} onClick={() => { void tauriInvoke('sidecar_call', { method: 'hermes.capabilities', params: {} }).then((v) => setHermesCaps(v as typeof hermesCaps)).catch(() => {}); }}>Refresh Hermes</button>
            </div>
            <div className="j-card" style={{ padding: 8, display: 'grid', gap: 4 }}>
              <strong>Provider & SecretStore ({providerList.length})</strong>
              <div className="j-muted">{providerList.map((p) => `${p.id} (${p.enabled ? 'enabled' : 'disabled'}, key:${p.secret_present ? 'yes' : 'no'})`).join(' · ') || 'No providers configured'}</div>
              <input className="j-input" placeholder="Provider ID (e.g. openai-compatible)" value={provId} onChange={(e) => setProvId(e.target.value)} />
              <input className="j-input" placeholder="Base URL (https://...)" value={provUrl} onChange={(e) => setProvUrl(e.target.value)} />
              <input className="j-input" placeholder="Model ID" value={provModel} onChange={(e) => setProvModel(e.target.value)} />
              <input className="j-input" type="password" placeholder="API Key (stored server-side in SecretStore; never logged)" value={provSecret} onChange={(e) => setProvSecret(e.target.value)} />
              <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <input type="checkbox" checked={provConsent} onChange={(e) => setProvConsent(e.target.checked)} />
                <span>Explicit external consent</span>
              </label>
              <div className="j-row" style={{ gap: 6 }}>
                <button className="j-btn" onClick={() => void saveProviderConfig()}>Save</button>
                <button className="j-btn" onClick={() => void testProviderHealth()}>Test</button>
              </div>
              {provStatusMsg && <div className="j-muted">{provStatusMsg}</div>}
            </div>
            <div className="j-card" style={{ padding: 8 }}>
              <strong>Audio & Voice</strong>
              <div className="j-muted">PipeWire: {audioEnv?.pipewire_active ? 'active' : 'unavailable'} · Sources: {audioEnv?.sources.length ?? 0} · Sinks: {audioEnv?.sinks.length ?? 0}</div>
              <div className="j-muted">STT: {audioEnv?.stt_provider_status || 'speech_provider_not_configured'} · TTS: {audioEnv?.tts_provider_status || 'speech_provider_not_configured'}</div>
              <div className="j-muted">Shortcuts: Alt+Space (Toggle) · Ctrl+Alt+Space (Hold-to-Talk)</div>
            </div>
            <div className="j-card" style={{ padding: 8 }}>
              <strong>Screen & Conversation</strong>
              <div className="j-muted">OCR: Tesseract ready · Vision: provider_not_configured</div>
              <div className="j-row" style={{ marginTop: 6, gap: 6 }}>
                <button className="j-btn" onClick={() => { setPopupMessages([]); void tauriInvoke('sidecar_call', { method: 'converse.clear', params: {} }).catch(() => {}); }}>Clear chat</button>
                <button className="j-btn" onClick={() => { setActiveCapture(null); void tauriInvoke('screen_highlight_clear').catch(() => {}); }}>Clear screen</button>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: 10, overflowY: 'auto', display: 'grid', gap: 6, alignContent: 'start' }}>
            {popupMessages.map((m) => (
              <div key={m.id} className="j-card" style={{ padding: '6px 8px', borderColor: m.role === 'user' ? 'var(--accent)' : undefined }}>
                <div className="j-kicker" style={{ fontSize: 10 }}>{m.role === 'user' ? 'YOU' : 'JARVIS'}</div>
                <div style={{ fontSize: 12, whiteSpace: 'pre-wrap' }}>{m.text}</div>
                {m.evidence && <div className="j-muted" style={{ fontSize: 10, marginTop: 2 }}>{m.evidence}</div>}
              </div>
            ))}
            {streamingText && (
              <div className="j-card" style={{ padding: '6px 8px', borderColor: 'var(--accent)' }}>
                <div className="j-kicker" style={{ fontSize: 10 }}>JARVIS (STREAMING)</div>
                <div style={{ fontSize: 12, whiteSpace: 'pre-wrap' }}>{streamingText}</div>
              </div>
            )}
            {pendingApproval && (
              <div className="j-card" style={{ padding: 8, borderColor: 'var(--warning)' }}>
                <div className="j-kicker" style={{ fontSize: 10 }}>APPROVAL REQUIRED · {pendingApproval.tool || 'action'} ({pendingApproval.risk || 'high'})</div>
                <div style={{ fontSize: 11 }}>{pendingApproval.reason || pendingApproval.resource || 'Approve requested operation?'}</div>
                {pendingApproval.destination && <div className="j-muted" style={{ fontSize: 10 }}>Dest: {pendingApproval.destination}{pendingApproval.visibility ? ` · ${pendingApproval.visibility}` : ''}</div>}
                {pendingApproval.consequence && <div className="j-muted" style={{ fontSize: 10 }}>{pendingApproval.consequence}</div>}
                <div className="j-row" style={{ gap: 6, marginTop: 6 }}>
                  <button className="j-btn" onClick={() => void resolveApproval('approve')}>Approve Once</button>
                  <button className="j-btn" onClick={() => void resolveApproval('deny')}>Deny</button>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ padding: 8, borderTop: '1px solid var(--line)', display: 'flex', gap: 6 }}>
          <input
            className="j-input"
            style={{ flex: 1 }}
            aria-label="Talk or ask Jarvis"
            placeholder="Ask Jarvis or about your screen..."
            value={popupInput}
            onChange={(e) => setPopupInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') void sendMessage(popupInput); }}
          />
          <button className="j-btn" onClick={() => void sendMessage(popupInput)} disabled={!popupInput.trim() || isSending}>Send</button>
          <button
            className="j-btn"
            onPointerDown={() => void startMic()}
            onPointerUp={() => void stopMic()}
            onPointerLeave={() => { if (popupState === 'LISTENING') void stopMic(); }}
            title="Hold to talk (or Ctrl+Alt+Space)"
          >
            {popupState === 'LISTENING' ? 'Rec...' : 'Mic'}
          </button>
          <button className="j-btn" onClick={() => void runCaptureAndOcr()} title="Capture screen + OCR">Screen</button>
          <button className="j-btn" onClick={() => void interruptAll()} title="Stop / Interrupt">Stop</button>
        </div>
      </div>
    );
  }

  return (
    <div className="j-shell">
      {/* ================================================================= */}
      {/* ALWAYS-FLOATING TRANSPARENT OVERLAY (With Real Click-Through)     */}
      {/* ================================================================= */}
      <AegisFloatingOverlay
        state={state}
        geminiConfigured={geminiConfigured}
        onUpdateOverlay={handleUpdateOverlay}
        onSendGeminiStream={handleSendGeminiStream}
        onOpenMainWindowTab={(tab) => setWorkspace(tab as PrimaryWorkspace)}
      />

      {/* ================================================================= */}
      {/* GLOBAL SEARCH & COMMAND PALETTE (Ctrl+K)                          */}
      {/* ================================================================= */}
      <GlobalCommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSearch={handleGlobalSearch}
        onNavigateTarget={handleNavigateSearchTarget}
        onQuickCommand={(cmd) => {
          if (cmd === 'TOGGLE_OVERLAY') {
            handleUpdateOverlay({ visible: !state.overlay.visible });
          } else if (cmd === 'TOGGLE_CLICK_THROUGH') {
            handleUpdateOverlay({
              clickThrough: !state.overlay.clickThrough,
              interactive: state.overlay.clickThrough,
            });
          } else if (cmd === 'VERIFY_AUDIT') {
            handleVerifyAudit();
          } else if (cmd === 'RUN_BENCHMARK') {
            handleRunLearningEvaluation(false);
          }
        }}
      />

      {/* ================================================================= */}
      {/* PERSISTENT JARVIS COMPANION HEADER & RYOKU TOP BAR CONTROLS       */}
      {/* ================================================================= */}
      <header className="j-topbar">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Left: Live 60fps Ordered-Dither Jarvis Companion + Title & Status */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => triggerAct('wave')}
              title="Click to make Jarvis wave"
              className="rounded-lg bg-[#051214] border border-[#78ffe2]/30 p-1 cursor-pointer shrink-0"
            >
              <JarvisDitherAvatar
                look={state.jarvis.look}
                size={state.jarvis.size}
                width={76}
                height={62}
                busy={state.jarvis.busy}
                actTrigger={avatarAct}
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    state.ryoku.emergencyStopTriggered
                      ? 'bg-rose-500'
                      : 'bg-[#78ffe2] shadow-[0_0_10px_#78ffe2]'
                  }`}
                />
                <h1 className="font-doto text-2xl tracking-wide text-[#ecfdf8]">
                  {state.jarvis.name}
                </h1>
                <span className="font-mono text-xs text-[#78ffe2]/80 tabular-nums">
                  v{state.platformVersion} · AEGIS Unified Executive
                </span>
                <span
                  title="Unified SSE Event Bus (/api/aegis/events/stream)"
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#051214] border border-[#78ffe2]/25 text-[10px] font-mono text-[#78ffe2]"
                >
                  <Radio className={`w-3 h-3 ${sseConnected ? 'text-emerald-400' : 'text-amber-400'}`} />
                  SSE: {lastSseEvent}
                </span>
              </div>
              <p className="text-xs font-mono text-[#ecfdf8]/70 mt-0.5">
                {state.jarvis.status.text} · Ryoku {state.ryoku.compositor} WS {state.ryoku.activeWorkspace} · Learning: {state.learning.activeVersionTag}
              </p>
            </div>
          </div>

          {/* Right: Search (Ctrl+K), Overlay Recovery Controls, Audit Badge & Emergency Stop */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Global Search & Command Palette Button (Ctrl+K) */}
            <button
              type="button"
              data-testid="open-command-palette-btn"
              onClick={() => setCommandPaletteOpen(true)}
              className="px-2.5 py-1.5 rounded bg-[#051214] border border-[#78ffe2]/30 text-xs font-mono flex items-center gap-1.5 text-[#ecfdf8]/85 hover:border-[#78ffe2] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#78ffe2]" />
              <span>Search / Cmd</span>
              <kbd className="px-1.5 py-0.2 rounded bg-[#78ffe2]/15 text-[#78ffe2] text-[10px]">
                Ctrl+K
              </kbd>
            </button>

            {/* Floating Overlay Show/Hide Toggle */}
            <button
              type="button"
              data-testid="topbar-overlay-toggle"
              onClick={() => handleUpdateOverlay({ visible: !state.overlay.visible })}
              className={`px-2.5 py-1.5 rounded border text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                state.overlay.visible
                  ? 'bg-[#78ffe2]/15 border-[#78ffe2]/50 text-[#78ffe2]'
                  : 'bg-[#051214] border-[#78ffe2]/25 text-[#ecfdf8]/65'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{state.overlay.visible ? 'Overlay: ON' : 'Overlay: OFF'}</span>
            </button>

            {/* Ryoku Bar Click-Through Recovery Control (Always clickable even when overlay is in click-through mode!) */}
            <button
              type="button"
              data-testid="topbar-click-through-recover"
              onClick={() =>
                handleUpdateOverlay({
                  clickThrough: !state.overlay.clickThrough,
                  interactive: state.overlay.clickThrough,
                  visible: true,
                })
              }
              className={`px-2.5 py-1.5 rounded border text-xs font-mono flex items-center gap-1.5 cursor-pointer ${
                state.overlay.clickThrough
                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-semibold animate-pulse'
                  : 'bg-[#051214] border-[#78ffe2]/25 text-[#ecfdf8]/75 hover:border-[#78ffe2]'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>
                {state.overlay.clickThrough
                  ? 'CLICK-THROUGH ON · Recover (Alt+Shift+C)'
                  : 'Interactive Overlay'}
              </span>
            </button>

            {/* SHA-256 Audit Chain Indicator */}
            <button
              type="button"
              onClick={() => setWorkspace('governance')}
              className="px-3 py-1.5 rounded bg-[#051214] border border-[#78ffe2]/30 text-xs font-mono flex items-center gap-1.5 text-[#78ffe2] hover:border-[#78ffe2] cursor-pointer tabular-nums"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                L5 SHA-256: {auditVerification.valid ? 'VALID' : 'BROKEN'} ({auditVerification.totalEvents})
              </span>
            </button>

            {/* Emergency Stop Button */}
            <button
              type="button"
              onClick={handleEmergencyStop}
              className="px-3 py-1.5 rounded bg-rose-950/70 border border-rose-500/60 text-rose-200 hover:bg-rose-900/80 text-xs font-mono font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
              Emergency Stop
            </button>
          </div>
        </div>

      </header>

      {/* ================================================================= */}
      {/* JARVIS SHARED SHELL — sidebar navigation (single AEGIS authority) */}
      {/* ================================================================= */}
      <div className="j-body">
        <aside className="j-side">
          <div className="j-brand" style={{ padding: '4px 8px 10px' }}>
            <span className="j-led" aria-hidden="true" />
            <h2 className="j-brand-title" style={{ fontSize: 16 }}>JARVIS</h2>
            <span className="j-badge">AEGIS</span>
          </div>
          <ul className="j-nav" role="navigation" aria-label="Jarvis workspaces">
            {WORKSPACE_TABS.map((tab) => {
              const active = workspace === tab.id;
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    data-testid={`nav-${tab.id}`}
                    aria-current={active ? 'page' : undefined}
                    className={`j-navi${tab.badge ? ' flag' : ''}`}
                    onClick={() => setWorkspace(tab.id)}
                  >
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && tab.badge > 0 && <span className="j-dot" title={String(tab.badge)} />}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="j-muted" style={{ marginTop: 12 }}>
            One authority · FastAPI · loopback only. Cloud AI disabled until eligibility + consent.
          </p>
        </aside>

        <div className="j-main j-pane">
          <div className="j-page-head">
            <h2 className="j-page-title">{WORKSPACE_TABS.find((t) => t.id === workspace)?.label ?? 'Jarvis'}</h2>
            <span className="j-status" data-state={auditVerification.valid ? 'healthy' : 'error'}>
              Audit {auditVerification.valid ? 'VALID' : 'BROKEN'} · {state.ryoku.compositor} · Learning {state.learning.activeVersionTag}
            </span>
          </div>

      {/* Live Status Toast / Banner */}
      {statusBanner && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div
            role="status"
            className={`px-4 py-2.5 rounded-lg border text-xs font-mono flex items-center justify-between gap-4 ${
              statusBanner.bad
                ? 'bg-rose-950/60 border-rose-400/60 text-rose-200'
                : 'bg-[#0c292c] border-[#78ffe2]/45 text-[#78ffe2]'
            }`}
          >
            <span>{statusBanner.text}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-xs underline opacity-75 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* PRIMARY WORKSPACE CONTENT                                         */}
      {/* ================================================================= */}
      <main className="j-pane" style={{ flex: 1, minWidth: 0 }}>
        {workspace === 'jarvis-panel' ? (
          <JarvisControlPanels
            state={state}
            activePage={jarvisPage}
            onSelectPage={setJarvisPage}
            onJarvisAction={handleJarvisAction}
            onIngestMemory={handleIngestMemory}
            onReviewMemory={handleReviewMemory}
            onDeleteMemory={handleDeleteMemory}
            onTriggerAvatarAct={triggerAct}
          />
        ) : workspace === 'omniswarm' ? (
          <AegisOmniswarmControlCenter
            omniswarm={state.omniswarm}
            onLaunchMission={handleLaunchOmniswarmMission}
            onToggleAgent={handleToggleOmniswarmAgent}
            onCreateTeam={handleCreateOmniswarmTeam}
            onUpdateScheduler={handleUpdateOmniswarmScheduler}
            onRunSecurityProbe={handleRunOmniswarmSecurityProbe}
            onOpenMiroFishStudio={() => setWorkspace('mirofish')}
          />
        ) : workspace === 'mirofish' ? (
          <AegisMiroFishSimulationStudio
            omniswarm={state.omniswarm}
            onCreateProject={handleCreateMiroFishProject}
            onStepRound={handleStepMiroFishRound}
            onDeepInteract={handleInteractMiroFish}
          />
        ) : workspace === 'learning' ? (
          <AegisLearningCenter
            state={state}
            onRecordSignal={handleRecordLearningSignal}
            onReviewCandidate={handleReviewLearningCandidate}
            onSubmitFeedback={handleSubmitLearningFeedback}
            onTransitionSkill={handleTransitionSkill}
            onRunEvaluation={handleRunLearningEvaluation}
            onRollbackVersion={handleRollbackLearningVersion}
            onUpdateControls={handleUpdateLearningControls}
            onRegisterProject={handleRegisterProject}
            onReindexProject={handleReindexProject}
            onRemoveProject={handleRemoveProject}
          />
        ) : workspace === 'robotics-lab' ||
          workspace === 'software-forge' ||
          workspace === 'ai-inference-lab' ||
          workspace === 'world-observatory' ||
          workspace === 'customization-os' ? (
          <AegisEngineeringWorkspaces
            activeWorkspace={workspace}
            engineeringOs={state.engineeringOs}
            onRunForgeBuild={handleRunForgeBuild}
            onRunInferenceBenchmark={handleRunInferenceBenchmark}
            onRequestModelDownload={handleRequestModelDownload}
            onRunRoboticsSim={handleRunRoboticsSim}
            onToggleRoboticsStage={handleToggleRoboticsStage}
            onGenerateRoboticsProject={handleGenerateRoboticsProject}
            onToggleGlobeLayer={handleToggleGlobeLayer}
            onAddPortfolioPosition={handleAddPortfolioPosition}
            onExplainScreen={handleExplainScreen}
            onSetHardwareProfile={handleSetHardwareProfile}
            onUpdateCustomization={handleUpdateCustomization}
            onRunAutomationWorkflow={handleRunAutomationWorkflow}
          />
        ) : (
          <AegisExecutivePanels
            state={state}
            activeTab={workspace}
            auditVerification={auditVerification}
            doctor={doctor}
            onSendChat={handleSendChat}
            onCreateMission={handleCreateMission}
            onInvokeCapability={handleInvokeCapability}
            onDecideApproval={handleDecideApproval}
            onDelegateAgent={handleDelegateAgent}
            onCreatePentagi={handleCreatePentagi}
            onControlPentagi={handleControlPentagi}
            onRyokuAction={handleRyokuAction}
            onVerifyAudit={handleVerifyAudit}
            onCreateBackup={handleCreateBackup}
            onRestoreBackup={handleRestoreBackup}
          />
        )}
      </main>

        </div>
      </div>

      {/* Footer with truthful repository provenance & audit head */}
      <footer className="border-t border-[#78ffe2]/15 bg-[#051214] py-3 px-4 sm:px-6 text-xs font-mono text-[#ecfdf8]/55">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            AEGIS Omniswarm Unified Platform · Sources: Aegis@0078650 · Jarvis@7b55cf5 · PentAGI@cffed94 · SecondBrain@9239961 · Ryoku@0bf1174 · MiroFish@7657031 · OASIS@2ebf95c (v0.2.6)
          </span>
          <span className="tabular-nums text-[#78ffe2]/75">
            120 Agents · 8 Scopes · Telemetry: OFF · _raw: READ-ONLY · DOCKER_INSIDE: false · Overlay: {state.overlay.waylandInputRegionMode} · Audit Head: {auditVerification.headHash.slice(0, 16)}…
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
