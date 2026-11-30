import React, { useState } from 'react';
import {
  Send,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Terminal,
  GitBranch,
  Cpu,
  FileCode,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  Play,
  Square,
  Download,
  RotateCcw,
  Layers,
  Monitor,
  ExternalLink,
  Activity,
} from 'lucide-react';
import type {
  AegisUnifiedState,
  PrivacyTier,
  TruthfulStatus,
} from '../core/aegisEngine';

export type ExecutiveTabId =
  | 'command'
  | 'missions'
  | 'agentmoe'
  | 'pentagi'
  | 'ryoku'
  | 'governance'
  | 'showcase';

interface AegisExecutivePanelsProps {
  state: AegisUnifiedState;
  activeTab: ExecutiveTabId;
  auditVerification: {
    valid: boolean;
    totalEvents: number;
    headHash: string;
    brokenAtIndex?: number;
    verifiedAt: string;
  };
  doctor: {
    overallStatus: TruthfulStatus;
    checks: { id: string; subsystem: string; status: TruthfulStatus; detail: string }[];
    resourceBudgets: { component: string; state: string; memoryBudgetMb: number; currentMb: number }[];
  };
  onSendChat: (payload: {
    prompt: string;
    privacyTier: PrivacyTier;
    requestedModel: string;
    consentEgress: boolean;
  }) => Promise<{ allowed: boolean; reason: string }>;
  onCreateMission: (payload: {
    title: string;
    goal: string;
    privacyTier: PrivacyTier;
    targetFilePath: string;
  }) => Promise<void>;
  onInvokeCapability: (payload: {
    capabilityId: string;
    params: Record<string, unknown>;
    approvalId?: string;
  }) => Promise<{ status: string; reason?: string; output?: Record<string, unknown> }>;
  onDecideApproval: (id: string, decision: 'APPROVED' | 'DENIED', reason: string) => Promise<void>;
  onDelegateAgent: (agentId: string, taskTitle: string) => Promise<void>;
  onCreatePentagi: (payload: {
    name: string;
    targetAllowlist: string[];
    authorizationBasis: string;
    dockerInside: boolean;
  }) => Promise<{ ok: boolean; error?: string; errorCode?: string }>;
  onControlPentagi: (id: string, action: 'START' | 'PAUSE' | 'STOP' | 'EXPORT_TO_MEMORY') => Promise<void>;
  onRyokuAction: (payload: Record<string, unknown>) => Promise<void>;
  onVerifyAudit: () => Promise<void>;
  onCreateBackup: (label: string) => Promise<void>;
  onRestoreBackup: (snapshotId: string) => Promise<void>;
}

export const AegisExecutivePanels: React.FC<AegisExecutivePanelsProps> = ({
  state,
  activeTab,
  auditVerification,
  doctor,
  onSendChat,
  onCreateMission,
  onInvokeCapability,
  onDecideApproval,
  onDelegateAgent,
  onCreatePentagi,
  onControlPentagi,
  onRyokuAction,
  onVerifyAudit,
  onCreateBackup,
  onRestoreBackup,
}) => {
  // L3 Command & Chat form state
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatPrivacy, setChatPrivacy] = useState<PrivacyTier>('P0');
  const [chatModel, setChatModel] = useState(
    `${state.jarvis.model.provider}:${state.jarvis.model.id}`
  );
  const [chatConsent, setChatConsent] = useState(false);
  const [chatFeedback, setChatFeedback] = useState<string | null>(null);

  // L6 Four-C Mission form state
  const [missionTitle, setMissionTitle] = useState('');
  const [missionGoal, setMissionGoal] = useState('');
  const [missionPrivacy, setMissionPrivacy] = useState<PrivacyTier>('P0');
  const [missionFile, setMissionFile] = useState('projects/aegis-unified/missions/ryoku-hardening.md');

  // L5 Capability Sandbox tester
  const [capId, setCapId] = useState('fs.read');
  const [capPath, setCapPath] = useState('projects/aegis-unified/README.md');
  const [capContent, setCapContent] = useState('# Updated by AEGIS L5 Capability Pipeline');
  const [capResult, setCapResult] = useState<string | null>(null);

  // AgentMoe delegation form
  const [selectedAgentId, setSelectedAgentId] = useState(state.agentMoe[0]?.id || 'coding-agent');
  const [agentTaskTitle, setAgentTaskTitle] = useState('');

  // PentAGI engagement form
  const [pentName, setPentName] = useState('Internal Microservice TLS & Header Verification');
  const [pentTargets, setPentTargets] = useState('10.20.40.15/32, internal-auth.local');
  const [pentTicket, setPentTicket] = useState('Signed Security Authorization SEC-2026-880');
  const [pentDockerInside, setPentDockerInside] = useState(false);
  const [pentError, setPentError] = useState<string | null>(null);

  // Backup label
  const [backupLabel, setBackupLabel] = useState('operator-verified-checkpoint');

  // Native Jarvis Showcase URL
  const [showcaseSurface, setShowcaseSurface] = useState<'panel' | 'onboarding' | 'desktop'>('panel');

  return (
    <div className="space-y-5">
      {/* ================================================================= */}
      {/* TAB 1: L3 PRIVACY-AWARE COMMAND & CHAT                            */}
      {/* ================================================================= */}
      {activeTab === 'command' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 jarvis-pixel-frame rounded-lg p-5 flex flex-col justify-between min-h-[520px]">
            <div className="border-b border-[#78ffe2]/15 pb-3 mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  AEGIS L3 Command & Privacy-Aware Model Router
                </h2>
                <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                  P0 prompts remain strictly on local Ollama/Prowl daemons. Cloud routing requires P1 classification + explicit egress consent.
                </p>
              </div>
              <span className="font-mono text-xs text-[#78ffe2] tabular-nums">
                Active Look: {state.jarvis.name} · Effort: {(state.jarvis.efforts.default || 'medium').toUpperCase()}
              </span>
            </div>

            {/* Chat Turns */}
            <div className="flex-1 space-y-3 overflow-y-auto max-h-[340px] pr-1 mb-4">
              {state.chatHistory.map((turn) => (
                <div
                  key={turn.id}
                  className={`p-3.5 rounded-lg border ${
                    turn.role === 'user'
                      ? 'bg-[#051214]/90 border-[#78ffe2]/25 ml-6'
                      : 'bg-[#0c292c]/90 border-[#78ffe2]/40 mr-6'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#78ffe2]/75 mb-1.5">
                    <span>
                      {turn.role === 'user' ? 'OPERATOR' : `JARVIS (${state.jarvis.name})`} · {turn.privacyTier} · {turn.routedProvider}:{turn.routedModel}
                    </span>
                    <span className="tabular-nums">
                      SHA-256: {turn.auditHash.slice(0, 12)}…
                    </span>
                  </div>
                  <p className="text-sm text-[#ecfdf8] leading-relaxed">{turn.content}</p>
                </div>
              ))}
            </div>

            {/* Chat Input & Privacy Controls */}
            <div className="space-y-3 pt-3 border-t border-[#78ffe2]/15">
              {chatFeedback && (
                <div className="p-2.5 rounded bg-amber-950/40 border border-amber-400/50 text-xs text-amber-200 font-mono">
                  {chatFeedback}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <label className="flex items-center gap-1.5 font-mono text-[#ecfdf8]/80">
                  <span>Privacy Tier:</span>
                  <select
                    aria-label="Privacy Tier"
                    value={chatPrivacy}
                    onChange={(e) => setChatPrivacy(e.target.value as PrivacyTier)}
                    className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2 py-1 text-xs font-mono text-[#78ffe2]"
                  >
                    <option value="P0">P0 (Strict Local-Only)</option>
                    <option value="P1">P1 (Personal · Consent Required for Cloud)</option>
                    <option value="P2">P2 (Public / Sanitized)</option>
                  </select>
                </label>

                <label className="flex items-center gap-1.5 font-mono text-[#ecfdf8]/80">
                  <span>Route Target:</span>
                  <select
                    aria-label="Route Target Model"
                    value={chatModel}
                    onChange={(e) => setChatModel(e.target.value)}
                    className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2 py-1 text-xs font-mono text-[#ecfdf8]"
                  >
                    <option value="ollama:qwen3-coder-32b">ollama:qwen3-coder-32b (Local P0)</option>
                    <option value="ollama:deepseek-r1-32b">ollama:deepseek-r1-32b (Local P0)</option>
                    <option value="prowl:prowl-research-index">prowl:prowl-research-index (Local P0)</option>
                    <option value="gemini:gemini-2.5-flash">gemini:gemini-2.5-flash (Cloud Opt-In)</option>
                    <option value="anthropic:claude-sonnet-4-5">anthropic:claude-sonnet-4-5 (Cloud Opt-In)</option>
                  </select>
                </label>

                <label className="flex items-center gap-1.5 text-xs text-[#ecfdf8]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={chatConsent}
                    onChange={(e) => setChatConsent(e.target.checked)}
                    className="accent-[#78ffe2]"
                  />
                  Explicit cloud egress consent
                </label>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatPrompt}
                  onChange={(e) => setChatPrompt(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter' && chatPrompt.trim()) {
                      const res = await onSendChat({
                        prompt: chatPrompt.trim(),
                        privacyTier: chatPrivacy,
                        requestedModel: chatModel,
                        consentEgress: chatConsent,
                      });
                      if (!res.allowed) setChatFeedback(res.reason);
                      else {
                        setChatFeedback(null);
                        setChatPrompt('');
                      }
                    }
                  }}
                  placeholder="Ask Jarvis / AEGIS L3 Router (or test P0 cloud egress block)…"
                  className="flex-1 bg-[#051214] border border-[#78ffe2]/30 rounded px-3.5 py-2 text-sm text-[#ecfdf8] focus:outline-none focus:border-[#78ffe2]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!chatPrompt.trim()) return;
                    const res = await onSendChat({
                      prompt: chatPrompt.trim(),
                      privacyTier: chatPrivacy,
                      requestedModel: chatModel,
                      consentEgress: chatConsent,
                    });
                    if (!res.allowed) setChatFeedback(res.reason);
                    else {
                      setChatFeedback(null);
                      setChatPrompt('');
                    }
                  }}
                  className="px-4 py-2 rounded bg-[#78ffe2] text-[#051214] font-semibold text-sm flex items-center gap-1.5 hover:bg-[#78ffe2]/90 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Execute
                </button>
              </div>
            </div>
          </div>

          {/* Right L3 Policy Summary Card */}
          <div className="lg:col-span-4 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <h3 className="font-doto text-lg text-[#78ffe2]">
              L3 Privacy Matrix & Invariants
            </h3>
            <div className="space-y-2.5 text-xs">
              <div className="jarvis-card rounded p-3 space-y-1">
                <div className="font-mono font-semibold text-[#78ffe2]">P0 · Strict Local-Only</div>
                <p className="text-[#ecfdf8]/70">
                  Credentials, Second Brain `_raw` notes, and system configs. Hard-blocked from leaving loopback (`127.0.0.1`) even if consent is checked.
                </p>
              </div>
              <div className="jarvis-card rounded p-3 space-y-1">
                <div className="font-mono font-semibold text-amber-300">P1 · Personal / Consented</div>
                <p className="text-[#ecfdf8]/70">
                  General workspace queries. Defaults to local Ollama/Prowl; can route to Gemini/Claude only when `consentEgress=true`.
                </p>
              </div>
              <div className="jarvis-card rounded p-3 space-y-1">
                <div className="font-mono font-semibold text-emerald-300">Fallback Slot Protection</div>
                <p className="text-[#ecfdf8]/70">
                  Slot 1: `{state.jarvis.fallbacks.slots[0]}` · Slot 2: `{state.jarvis.fallbacks.slots[1]}`
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: L6 FOUR-C PLANNER & L5 GOVERNED CAPABILITIES               */}
      {/* ================================================================= */}
      {activeTab === 'missions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Four-C Mission Planner */}
          <div className="lg:col-span-7 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                AEGIS L6 Four-C Planner (Clarify · Constrain · Compile · Certify)
              </h2>
              <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                Every mutating step generates a single-use expiring L5 approval lease and independent SHA-256 post-write verification.
              </p>
            </div>

            {/* New Mission Form */}
            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">Launch Governed Four-C Mission</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={missionTitle}
                  onChange={(e) => setMissionTitle(e.target.value)}
                  placeholder="Mission title (e.g., Harden Hyprland Socket Policy)"
                  className="bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
                <input
                  type="text"
                  value={missionFile}
                  onChange={(e) => setMissionFile(e.target.value)}
                  placeholder="Target workspace artifact path"
                  className="bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={missionGoal}
                  onChange={(e) => setMissionGoal(e.target.value)}
                  placeholder="Mission objective & verification criteria…"
                  className="flex-1 bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
                <select
                  aria-label="Mission Privacy Tier"
                  value={missionPrivacy}
                  onChange={(e) => setMissionPrivacy(e.target.value as PrivacyTier)}
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1.5 text-xs font-mono text-[#78ffe2]"
                >
                  <option value="P0">P0 Local</option>
                  <option value="P1">P1 Consented</option>
                </select>
                <button
                  type="button"
                  onClick={async () => {
                    if (!missionTitle.trim() || !missionGoal.trim()) return;
                    await onCreateMission({
                      title: missionTitle.trim(),
                      goal: missionGoal.trim(),
                      privacyTier: missionPrivacy,
                      targetFilePath: missionFile.trim(),
                    });
                    setMissionTitle('');
                    setMissionGoal('');
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Compile Four-C Plan
                </button>
              </div>
            </div>

            {/* Active Missions List */}
            <div className="space-y-3">
              {state.missions.map((mis) => (
                <div key={mis.id} className="jarvis-card rounded-lg p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-[#78ffe2]">{mis.title}</h4>
                      <p className="text-xs text-[#ecfdf8]/70">{mis.goal}</p>
                    </div>
                    <span className="text-xs font-mono text-[#78ffe2] bg-[#051214] px-2.5 py-1 rounded border border-[#78ffe2]/30">
                      {mis.status} · {mis.privacyTier}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {mis.steps.map((st) => (
                      <div
                        key={st.id}
                        className="bg-[#051214]/80 border border-[#78ffe2]/15 rounded p-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-[#78ffe2] font-semibold">{st.stage}</span>
                          <span
                            className={
                              st.status === 'COMPLETED'
                                ? 'text-emerald-300'
                                : st.status === 'WAITING_APPROVAL'
                                ? 'text-amber-300'
                                : 'text-[#ecfdf8]/55'
                            }
                          >
                            {st.status}
                          </span>
                        </div>
                        <div className="text-[#ecfdf8]/90 font-medium">{st.title}</div>
                        <div className="text-[11px] font-mono text-[#ecfdf8]/55">
                          Cap: {st.capabilityId} · {st.verificationNote}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right L5 8-Capability Sandbox & Virtual Workspace Inspector */}
          <div className="lg:col-span-5 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h3 className="font-doto text-lg text-[#78ffe2]">
                L5 Descriptor Sandbox (8 File Capabilities)
              </h3>
              <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                Test read-only execution, mutating approval leases, `../` traversal blocks, and `_raw` immutability.
              </p>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Capability"
                  value={capId}
                  onChange={(e) => setCapId(e.target.value)}
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1.5 text-xs font-mono text-[#78ffe2]"
                >
                  {state.capabilities
                    .filter((c) => c.category === 'FILESYSTEM')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id} ({c.mutating ? 'L5 Lease Required' : 'Read-Only'})
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  value={capPath}
                  onChange={(e) => setCapPath(e.target.value)}
                  placeholder="Workspace path (try _raw/note.md or ../etc/shadow)"
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1.5 text-xs font-mono text-[#ecfdf8]"
                />
              </div>

              {(capId === 'fs.write' || capId === 'fs.patch') && (
                <textarea
                  rows={2}
                  value={capContent}
                  onChange={(e) => setCapContent(e.target.value)}
                  className="w-full bg-[#051214] border border-[#78ffe2]/25 rounded p-2 text-xs font-mono text-[#ecfdf8]"
                />
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onInvokeCapability({
                      capabilityId: capId,
                      params: { path: capPath, content: capContent },
                    });
                    setCapResult(JSON.stringify(res, null, 2));
                  }}
                  className="px-3 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Invoke Capability
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setCapId('fs.write');
                    setCapPath('_raw/2026-11-29-handover-notes.md');
                    const res = await onInvokeCapability({
                      capabilityId: 'fs.write',
                      params: {
                        path: '_raw/2026-11-29-handover-notes.md',
                        content: 'Attempted overwrite of immutable _raw',
                      },
                    });
                    setCapResult(JSON.stringify(res, null, 2));
                  }}
                  className="px-2.5 py-1.5 rounded text-xs font-mono border border-amber-400/40 text-amber-300 hover:bg-amber-400/10 cursor-pointer"
                >
                  Test _raw Write Block
                </button>
              </div>

              {capResult && (
                <pre className="bg-[#051214] border border-[#78ffe2]/20 rounded p-2.5 text-[11px] font-mono text-[#78ffe2] overflow-x-auto max-h-40">
                  {capResult}
                </pre>
              )}
            </div>

            {/* Virtual Workspace Files */}
            <div className="space-y-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#78ffe2]">
                Governed Workspace Files ({Object.keys(state.virtualWorkspaceFiles).length})
              </h4>
              {Object.entries(state.virtualWorkspaceFiles).map(([path, meta]) => (
                <div
                  key={path}
                  className="jarvis-card rounded p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-[#ecfdf8] font-semibold">{path}</span>
                    <span className={meta.readOnly ? 'text-amber-300' : 'text-[#78ffe2]'}>
                      {meta.readOnly ? 'IMMUTABLE (_raw)' : 'READ/WRITE (L5)'}
                    </span>
                  </div>
                  <p className="text-[#ecfdf8]/65 font-mono truncate">{meta.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: L6 AGENTMOE 14-ROLE COORDINATOR & PROJECT GRAPH            */}
      {/* ================================================================= */}
      {activeTab === 'agentmoe' && (
        <div className="space-y-5">
          <div className="jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  AEGIS L6 AgentMoe · 14-Role Specialist Coordinator
                </h2>
                <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                  Every specialist operates under an explicit privacy scope (`P0`/`P1`), capability allowlist, and token budget.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select AgentMoe Specialist"
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1.5 text-xs font-mono text-[#ecfdf8]"
                >
                  {state.agentMoe.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.category})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={agentTaskTitle}
                  onChange={(e) => setAgentTaskTitle(e.target.value)}
                  placeholder="Task to delegate to selected specialist…"
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8] min-w-[220px]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!agentTaskTitle.trim()) return;
                    await onDelegateAgent(selectedAgentId, agentTaskTitle.trim());
                    setAgentTaskTitle('');
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Delegate Task
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {state.agentMoe.map((ag) => (
                <div key={ag.id} className="jarvis-card rounded-lg p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#ecfdf8]">{ag.name}</span>
                    <span
                      className={`text-[11px] font-mono ${
                        ag.status === 'ACTIVE'
                          ? 'text-[#78ffe2]'
                          : ag.status === 'ISOLATED_WORKER'
                          ? 'text-amber-300'
                          : 'text-[#ecfdf8]/50'
                      }`}
                    >
                      {ag.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#ecfdf8]/70">{ag.role}</p>
                  <div className="text-[11px] font-mono text-[#78ffe2]/80">
                    {ag.category} · Privacy {ag.privacyScope} · {ag.modelProfile}
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#ecfdf8]/60 tabular-nums pt-1 border-t border-[#78ffe2]/10">
                    <span>
                      Tokens: {ag.usedTokens.toLocaleString()} / {ag.budgetTokens.toLocaleString()}
                    </span>
                    <span>Caps: {ag.allowedCapabilities.join(', ')}</span>
                  </div>
                  {ag.activeTask && (
                    <div className="text-xs font-mono text-[#78ffe2] bg-[#051214] px-2.5 py-1 rounded border border-[#78ffe2]/25 truncate">
                      Task: {ag.activeTask}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 5-Repository Project Intelligence Graph */}
          <div className="jarvis-pixel-frame rounded-lg p-5 space-y-3">
            <h3 className="font-doto text-lg text-[#78ffe2]">
              Cross-Repository Project Intelligence Graph (5 Audited Sources)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {state.projectGraph.map((node) => (
                <div key={node.id} className="jarvis-card rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#78ffe2]">{node.kind}</span>
                    <span className="text-[#ecfdf8]/55">@{node.commitSha}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#ecfdf8]">{node.label}</div>
                  <div className="text-xs font-mono text-[#ecfdf8]/65 truncate">
                    {node.repo} · {node.filePath}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: PENTAGI ISOLATED SECURITY LAB                              */}
      {/* ================================================================= */}
      {activeTab === 'pentagi' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Engagement Scope & Isolation Builder */}
          <div className="lg:col-span-5 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                PentAGI Security Lab · Isolated Adapter
              </h2>
              <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                Enforces `DOCKER_INSIDE=false` (blocks `P-CRIT-01` host Docker socket mounts), explicit target allowlists, and single-use L5 approval leases.
              </p>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">Create Scoped Security Engagement</h3>
              {pentError && (
                <div className="p-3 rounded bg-rose-950/60 border border-rose-400/60 text-xs font-mono text-rose-200">
                  {pentError}
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-mono text-[#ecfdf8]/75">Engagement Name</label>
                <input
                  type="text"
                  value={pentName}
                  onChange={(e) => setPentName(e.target.value)}
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono text-[#ecfdf8]/75">
                  Target Allowlist (Comma-separated IP/CIDR/Host; no wildcards or localhost)
                </label>
                <input
                  type="text"
                  value={pentTargets}
                  onChange={(e) => setPentTargets(e.target.value)}
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono text-[#ecfdf8]/75">
                  Written Authorization Basis / Ticket ID
                </label>
                <input
                  type="text"
                  value={pentTicket}
                  onChange={(e) => setPentTicket(e.target.value)}
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-mono text-amber-300 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pentDockerInside}
                  onChange={(e) => setPentDockerInside(e.target.checked)}
                  className="accent-amber-400"
                />
                Simulate unsafe DOCKER_INSIDE=true (Tests P-CRIT-01 L5 Block)
              </label>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await onCreatePentagi({
                      name: pentName,
                      targetAllowlist: pentTargets
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      authorizationBasis: pentTicket,
                      dockerInside: pentDockerInside,
                    });
                    if (!res.ok) {
                      setPentError(`[${res.errorCode || 'BLOCKED'}] ${res.error}`);
                    } else {
                      setPentError(null);
                    }
                  }}
                  className="px-4 py-2 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Request Scoped Engagement
                </button>
              </div>
            </div>
          </div>

          {/* Right: Active Engagements, Container Isolation, Tool Calls & CVE Findings */}
          <div className="lg:col-span-7 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <h3 className="font-doto text-lg text-[#78ffe2]">
              Scoped Engagements & Findings ({state.pentagiEngagements.length})
            </h3>

            <div className="space-y-4">
              {state.pentagiEngagements.map((eng) => {
                const lease = state.approvals.find((a) => a.id === eng.l5ApprovalId);
                return (
                  <div key={eng.id} className="jarvis-card rounded-lg p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#78ffe2]/15 pb-2.5">
                      <div>
                        <h4 className="text-sm font-semibold text-[#ecfdf8]">{eng.name}</h4>
                        <p className="text-xs font-mono text-[#78ffe2]/80">
                          Allowlist: {eng.targetAllowlist.join(', ')} · Isolation: DOCKER_INSIDE=false ({eng.workerIsolationMode})
                        </p>
                      </div>
                      <span className="text-xs font-mono text-[#78ffe2] bg-[#051214] px-2.5 py-1 rounded border border-[#78ffe2]/30">
                        {eng.status} · Worker: {eng.workerState}
                      </span>
                    </div>

                    {/* Lifecycle controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#ecfdf8]/65">
                        L5 Lease: {eng.l5ApprovalId} ({lease?.status || 'UNKNOWN'})
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {lease && lease.status === 'PENDING' && (
                          <button
                            type="button"
                            onClick={() =>
                              onDecideApproval(
                                lease.id,
                                'APPROVED',
                                `Approved scoped PentAGI assessment for ${eng.targetAllowlist.join(', ')}`
                              )
                            }
                            className="px-2.5 py-1 rounded bg-amber-400/20 border border-amber-400 text-amber-200 font-medium cursor-pointer"
                          >
                            Approve L5 Lease
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onControlPentagi(eng.id, 'START')}
                          disabled={eng.status !== 'APPROVED_READY' && lease?.status !== 'APPROVED'}
                          className="px-2.5 py-1 rounded bg-[#78ffe2]/20 border border-[#78ffe2]/50 text-[#78ffe2] disabled:opacity-40 cursor-pointer"
                        >
                          Start Worker
                        </button>
                        <button
                          type="button"
                          onClick={() => onControlPentagi(eng.id, 'STOP')}
                          className="px-2.5 py-1 rounded border border-rose-400/40 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        >
                          Stop & Teardown
                        </button>
                        <button
                          type="button"
                          onClick={() => onControlPentagi(eng.id, 'EXPORT_TO_MEMORY')}
                          className="px-2.5 py-1 rounded bg-[#78ffe2] text-[#051214] font-semibold cursor-pointer"
                        >
                          Export Findings to L4 Memory
                        </button>
                      </div>
                    </div>

                    {/* Findings */}
                    <div className="space-y-2 pt-2">
                      {eng.findings.map((f) => (
                        <div
                          key={f.id}
                          className="bg-[#051214]/85 border border-[#78ffe2]/20 rounded p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-mono">
                            <span
                              className={
                                f.severity === 'HIGH' || f.severity === 'CRITICAL'
                                  ? 'text-rose-400 font-semibold'
                                  : 'text-amber-300 font-semibold'
                              }
                            >
                              [{f.severity}] {f.cveOrCwe} · {f.target}
                            </span>
                            <span className="text-[#78ffe2]">
                              {f.importedToMemory ? 'Exported to L4 Memory' : `Confidence ${(f.confidence * 100).toFixed(0)}%`}
                            </span>
                          </div>
                          <div className="text-sm font-medium text-[#ecfdf8]">{f.title}</div>
                          <div className="text-[#ecfdf8]/65 font-mono">Evidence: {f.evidence}</div>
                          <div className="text-[#78ffe2]/85">Remediation: {f.remediation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: RYOKU LINUX DESKTOP, HYPRLAND IPC & QUICKSHELL BAR         */}
      {/* ================================================================= */}
      {activeTab === 'ryoku' && (
        <div className="space-y-5">
          {/* Interactive Ryoku Quickshell Top Bar Simulator */}
          <div className="jarvis-pixel-frame rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#78ffe2]/80">
              <span>RYOKU QUICKSHELL BAR SIMULATOR (integrations/ryoku/ryoku-plugins/aegis/content/Widget.qml)</span>
              <span>Compositor: {state.ryoku.compositor} · Edition: {state.ryoku.edition}</span>
            </div>

            <div className="bg-[#051214] border border-[#78ffe2]/35 rounded-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
              {/* Left: Hyprland Workspaces */}
              <div className="flex items-center gap-1.5">
                <span className="text-[#78ffe2] font-semibold mr-2">HYPRLAND</span>
                {[1, 2, 3, 4].map((ws) => (
                  <button
                    key={ws}
                    type="button"
                    onClick={() => onRyokuAction({ action: 'SWITCH_WORKSPACE', workspaceId: ws })}
                    className={`w-7 h-7 rounded flex items-center justify-center border cursor-pointer ${
                      state.ryoku.activeWorkspace === ws
                        ? 'bg-[#78ffe2] text-[#051214] border-[#78ffe2] font-bold'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/70 hover:border-[#78ffe2]'
                    }`}
                  >
                    {ws}
                  </button>
                ))}
              </div>

              {/* Center: AEGIS Bar Widget Pill */}
              <div className="flex items-center gap-3 bg-[#0a2326] border border-[#78ffe2]/40 px-3.5 py-1.5 rounded">
                <span className="w-2 h-2 rounded-full bg-[#78ffe2]" />
                <span className="text-[#ecfdf8] font-semibold">
                  AEGIS · {state.jarvis.name} · {state.defaultPrivacyTier}
                </span>
                <span className="text-[#78ffe2]/50">·</span>
                <span className="text-amber-300 tabular-nums">
                  {state.approvals.filter((a) => a.status === 'PENDING').length} Approvals
                </span>
                {state.ryoku.captureActive && (
                  <>
                    <span className="text-[#78ffe2]/50">·</span>
                    <span className="text-rose-400 font-semibold">MIC ACTIVE</span>
                  </>
                )}
              </div>

              {/* Right: Rashin / Prowl Coexistence & Mic Toggle */}
              <div className="flex items-center gap-2">
                <select
                  aria-label="Rashin Coexistence Mode"
                  value={state.ryoku.rashinMode}
                  onChange={(e) =>
                    onRyokuAction({
                      action: 'SET_RASHIN_MODE',
                      rashinMode: e.target.value,
                    })
                  }
                  className="bg-[#071a1c] border border-[#78ffe2]/30 rounded px-2 py-1 text-xs text-[#78ffe2]"
                >
                  <option value="adapter">Rashin Mode: Adapter (Recommended)</option>
                  <option value="coexist">Rashin Mode: Side-by-Side Coexist</option>
                  <option value="aegis-primary">Rashin Mode: AEGIS Primary</option>
                </select>
                <button
                  type="button"
                  onClick={() => onRyokuAction({ action: 'TOGGLE_MIC_CONSENT' })}
                  className={`px-2.5 py-1 rounded border cursor-pointer ${
                    state.ryoku.microphoneConsent
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/65'
                  }`}
                >
                  {state.ryoku.microphoneConsent ? 'Mic On' : 'Mic Off'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Hyprland IPC Windows */}
            <div className="lg:col-span-6 jarvis-pixel-frame rounded-lg p-5 space-y-3">
              <h3 className="font-doto text-lg text-[#78ffe2]">
                Hyprland IPC Managed Windows (Allowlisted Socket Adapter)
              </h3>
              <div className="space-y-2.5">
                {state.ryoku.windows.map((w) => (
                  <div
                    key={w.id}
                    className={`jarvis-card rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                      w.focused ? 'border-[#78ffe2]' : ''
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#ecfdf8]">{w.title}</div>
                      <div className="text-xs font-mono text-[#78ffe2]/75">
                        Class: {w.appClass} · Workspace {w.workspace} · {w.geometry}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRyokuAction({ action: 'FOCUS_WINDOW', windowId: w.id })}
                        className="px-2.5 py-1 rounded text-xs bg-[#78ffe2]/15 text-[#78ffe2] border border-[#78ffe2]/30 cursor-pointer"
                      >
                        {w.focused ? 'Focused' : 'Focus'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onRyokuAction({
                            action: 'MOVE_WINDOW',
                            windowId: w.id,
                            workspaceId: w.workspace === 1 ? 2 : 1,
                          })
                        }
                        className="px-2.5 py-1 rounded text-xs border border-[#78ffe2]/25 text-[#ecfdf8]/80 cursor-pointer"
                      >
                        Move to WS {w.workspace === 1 ? 2 : 1} (L5)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* R1-R11 Ryoku PluginKit Compliance Verifier */}
            <div className="lg:col-span-6 jarvis-pixel-frame rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-doto text-lg text-[#78ffe2]">
                  Ryoku PluginKit R1–R11 Compliance Audit
                </h3>
                <span className="text-xs font-mono text-[#78ffe2]">
                  11 / 11 RULES PASSED
                </span>
              </div>
              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                {state.ryoku.pluginValidation.rulesChecked.map((r) => (
                  <div
                    key={r.rule}
                    className="bg-[#051214]/80 border border-[#78ffe2]/20 rounded p-2.5 text-xs flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono font-semibold text-[#78ffe2]">{r.rule}</span>
                      <span className="text-[#ecfdf8] ml-2 font-medium">{r.title}</span>
                      <p className="text-[#ecfdf8]/60 font-mono text-[11px] mt-0.5">{r.detail}</p>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-300 shrink-0">PASS</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: L5 APPROVALS, SHA-256 AUDIT LEDGER, BACKUP & DOCTOR        */}
      {/* ================================================================= */}
      {activeTab === 'governance' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Single-Use L5 Approval Queue */}
            <div className="lg:col-span-6 jarvis-pixel-frame rounded-lg p-5 space-y-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                L5 Single-Use Expiring Approval Leases ({state.approvals.length})
              </h2>
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {state.approvals.map((apr) => (
                  <div key={apr.id} className="jarvis-card rounded-lg p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#78ffe2] font-semibold">
                        {apr.id} · {apr.capabilityId} · Risk: {apr.riskLevel}
                      </span>
                      <span
                        className={
                          apr.status === 'PENDING'
                            ? 'text-amber-300 font-semibold'
                            : apr.status === 'APPROVED' || apr.status === 'USED'
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }
                      >
                        {apr.status}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-[#ecfdf8]">
                      Target: {apr.targetScope}
                    </div>
                    <p className="text-xs text-[#ecfdf8]/70">
                      Requested by {apr.requestedBy} — {apr.reason}
                    </p>
                    {apr.status === 'PENDING' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            onDecideApproval(apr.id, 'APPROVED', 'Operator approved single-use L5 lease')
                          }
                          className="px-3 py-1 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                        >
                          Approve & Execute Single-Use Lease
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onDecideApproval(apr.id, 'DENIED', 'Operator denied L5 capability request')
                          }
                          className="px-3 py-1 rounded text-xs border border-rose-400/40 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                        >
                          Deny
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* System Doctor & Verified Snapshot Backup/Restore */}
            <div className="lg:col-span-6 jarvis-pixel-frame rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#78ffe2]/15 pb-2.5">
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  System Doctor & Verified Snapshots
                </h2>
                <span className="font-mono text-xs text-[#78ffe2]">
                  Overall: {doctor.overallStatus}
                </span>
              </div>

              <div className="space-y-1.5">
                {doctor.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="bg-[#051214]/80 border border-[#78ffe2]/15 rounded px-3 py-2 text-xs flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-[#ecfdf8]">{chk.subsystem}</div>
                      <div className="text-[11px] font-mono text-[#ecfdf8]/60">{chk.detail}</div>
                    </div>
                    <span
                      className={`font-mono text-[11px] shrink-0 ${
                        chk.status === 'READY'
                          ? 'text-emerald-300'
                          : chk.status === 'DEGRADED'
                          ? 'text-amber-300'
                          : 'text-[#78ffe2]/70'
                      }`}
                    >
                      {chk.status}
                    </span>
                  </div>
                ))}
              </div>

              {/* Snapshot Backup & Restore */}
              <div className="jarvis-card rounded-lg p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase text-[#78ffe2]">
                    Verified State Snapshots ({state.backups.length})
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={backupLabel}
                    onChange={(e) => setBackupLabel(e.target.value)}
                    placeholder="Snapshot label…"
                    className="flex-1 bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1 text-xs text-[#ecfdf8]"
                  />
                  <button
                    type="button"
                    onClick={() => onCreateBackup(backupLabel)}
                    className="px-3 py-1 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                  >
                    Create Snapshot
                  </button>
                </div>
                <div className="space-y-1.5 max-h-28 overflow-y-auto">
                  {state.backups.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between text-xs font-mono bg-[#051214] px-2.5 py-1.5 rounded border border-[#78ffe2]/15"
                    >
                      <span className="truncate">
                        {b.label} · SHA256:{b.checksum.slice(0, 10)}…
                      </span>
                      <button
                        type="button"
                        onClick={() => onRestoreBackup(b.id)}
                        className="text-[#78ffe2] hover:underline ml-2 shrink-0 cursor-pointer"
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Tamper-Evident SHA-256 Audit Hash Chain Ledger */}
          <div className="jarvis-pixel-frame rounded-lg p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h3 className="font-doto text-lg text-[#78ffe2]">
                  Tamper-Evident SHA-256 Audit Hash Chain ({auditVerification.totalEvents} Events)
                </h3>
                <p className="text-xs font-mono text-[#ecfdf8]/65">
                  Head Hash: {auditVerification.headHash} · Integrity:{' '}
                  <span className="text-emerald-300 font-semibold">
                    {auditVerification.valid ? 'VERIFIED_VALID' : 'TAMPER_DETECTED'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onVerifyAudit}
                className="px-3.5 py-1.5 rounded text-xs font-mono bg-[#78ffe2]/20 border border-[#78ffe2] text-[#78ffe2] hover:bg-[#78ffe2]/30 cursor-pointer"
              >
                Re-Verify Cryptographic Chain
              </button>
            </div>

            <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1 font-mono text-xs">
              {state.auditChain
                .slice()
                .reverse()
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="bg-[#051214]/85 border border-[#78ffe2]/15 rounded px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="space-x-2">
                      <span className="text-[#78ffe2]">#{ev.index}</span>
                      <span className="text-[#ecfdf8] font-semibold">[{ev.layer}]</span>
                      <span className="text-[#78ffe2]">{ev.action}</span>
                      <span className="text-[#ecfdf8]/75">→ {ev.target}</span>
                      <span className="text-[#ecfdf8]/55">({ev.details})</span>
                    </div>
                    <div className="text-[11px] text-[#78ffe2]/65 tabular-nums">
                      prev:{ev.prevHash.slice(0, 8)}… · hash:{ev.hash.slice(0, 12)}…
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 7: VERBATIM NATIVE JARVIS SHOWCASE RUNTIME VIEWER             */}
      {/* ================================================================= */}
      {activeTab === 'showcase' && (
        <div className="jarvis-pixel-frame rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#78ffe2]/15 pb-3">
            <div>
              <h2 className="font-doto text-xl text-[#78ffe2]">
                Verbatim Jarvis Showcase Runtime (HTML / Canvas / Dither Engine)
              </h2>
              <p className="text-xs text-[#ecfdf8]/70 mt-0.5">
                Inspect the unmodified upstream Jarvis `panel`, `onboarding`, and `desktop` surfaces directly from `/public/showcase/`.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(
                [
                  ['panel', 'Control Panel (/showcase/panel/index.html)'],
                  ['onboarding', 'Onboarding Setup Guide (/showcase/onboarding/index.html)'],
                  ['desktop', 'Desktop Companion (/showcase/desktop.html)'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setShowcaseSurface(id)}
                  className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    showcaseSurface === id
                      ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/70'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-[#78ffe2]/30 bg-[#051214] h-[640px]">
            <iframe
              title={`Jarvis Verbatim Showcase - ${showcaseSurface}`}
              src={
                showcaseSurface === 'panel'
                  ? '/showcase/panel/index.html?local=1&studio=on'
                  : showcaseSurface === 'onboarding'
                  ? '/showcase/onboarding/index.html'
                  : '/showcase/desktop.html'
              }
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
};
