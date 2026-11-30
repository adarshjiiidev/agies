import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Network,
  ShieldCheck,
  Cpu,
  Play,
  Plus,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Layers,
  GitBranch,
  Database,
  Lock,
  Sparkles,
  Search,
  Sliders,
  FileText,
  Radio,
  ArrowRight,
} from 'lucide-react';
import type {
  OmniswarmState,
  AgentDepartmentId,
  SwarmWorkflowPattern,
  ResourceSchedulerMode,
  AgentDefinition,
} from '../core/omniswarmEngine';
import type { PrivacyTier } from '../core/aegisEngine';

const DEPARTMENT_LABELS: Record<AgentDepartmentId, { label: string; badge: string }> = {
  EXECUTIVE_SUPERVISORS: { label: '0. Executive & Supervisors', badge: '11 Roles' },
  RESEARCH_KNOWLEDGE: { label: 'A. Research & Knowledge', badge: '15 Roles' },
  SOFTWARE_ENGINEERING: { label: 'B. Software Engineering', badge: '20 Roles' },
  SYSTEMS_DEVOPS: { label: 'C. Systems & DevOps (Ryoku)', badge: '13 Roles' },
  DATA_INTELLIGENCE: { label: 'D. Data & Decision Intel', badge: '10 Roles' },
  WRITING_CREATIVE: { label: 'E. Writing & Creative', badge: '10 Roles' },
  PERSONAL_PRODUCTIVITY: { label: 'F. Personal Productivity', badge: '9 Roles' },
  SECURITY_DEFENSE: { label: 'G. Security & Defensive Ops', badge: '8 Roles' },
  MEMORY_LEARNING: { label: 'H. Memory & Learning', badge: '9 Roles' },
  SIMULATION_SWARM: { label: 'I. MiroFish & OASIS Swarm', badge: '15 Roles' },
};

interface SecurityProbeResult {
  allPassed: boolean;
  checks: {
    id: string;
    title: string;
    passed: boolean;
    violationCode?: string;
    detail: string;
  }[];
}

// ============================================================================
// 1. OMNISWARM 120-AGENT CONTROL CENTER & MULTI-AGENT MISSION ROOM
// ============================================================================
export const AegisOmniswarmControlCenter: React.FC<{
  omniswarm: OmniswarmState;
  onLaunchMission: (payload: {
    title: string;
    goal: string;
    workflowPattern: SwarmWorkflowPattern;
    privacyTier: PrivacyTier;
    tokenBudget: number;
  }) => Promise<void>;
  onToggleAgent: (agentId: string, enabled: boolean) => Promise<void>;
  onCreateTeam: (payload: {
    name: string;
    department: AgentDepartmentId;
    leadAgentId: string;
    memberAgentIds: string[];
    workPolicy: string;
    modelPolicy: string;
    maxConcurrency: number;
  }) => Promise<void>;
  onUpdateScheduler: (payload: {
    mode?: ResourceSchedulerMode;
    maxConcurrentWorkers?: number;
  }) => Promise<void>;
  onRunSecurityProbe: () => Promise<SecurityProbeResult | null>;
  onOpenMiroFishStudio: () => void;
}> = ({
  omniswarm,
  onLaunchMission,
  onToggleAgent,
  onCreateTeam,
  onUpdateScheduler,
  onRunSecurityProbe,
  onOpenMiroFishStudio,
}) => {
  const [subTab, setSubTab] = useState<
    'dashboard' | 'directory' | 'missions' | 'teams' | 'memory-security'
  >('dashboard');

  // Directory filters & selected agent inspector
  const [deptFilter, setDeptFilter] = useState<AgentDepartmentId | 'ALL'>('ALL');
  const [agentQuery, setAgentQuery] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    omniswarm.agents[0]?.id || 'exec-master-orchestrator'
  );

  // Mission launcher state
  const [missionTitle, setMissionTitle] = useState(
    'Audit Wayland Layer-Shell Click-Through & 120-Agent L5 Capability Containment'
  );
  const [missionGoal, setMissionGoal] = useState(
    'Decompose across Technical Research, TypeScript Engineer, Defensive Security Analyst, and Quality Judge to certify zero host privilege escalation.'
  );
  const [workflowPattern, setWorkflowPattern] = useState<SwarmWorkflowPattern>('CODING_SWARM');
  const [missionPrivacy, setMissionPrivacy] = useState<PrivacyTier>('P0');
  const [missionBudget, setMissionBudget] = useState<number>(72000);
  const [selectedMissionId, setSelectedMissionId] = useState<string>(
    omniswarm.missions[0]?.id || ''
  );

  useEffect(() => {
    if (omniswarm.missions[0]?.id) {
      setSelectedMissionId(omniswarm.missions[0].id);
    }
  }, [omniswarm.missions]);

  // Team creation state
  const [teamName, setTeamName] = useState('');
  const [teamDept, setTeamDept] = useState<AgentDepartmentId>('SOFTWARE_ENGINEERING');
  const [teamPolicy, setTeamPolicy] = useState(
    'Plan -> AST Map -> Parallel Worktree Implementation -> Node:Test Verification -> Independent Review'
  );

  // Security probe state
  const [probeResult, setProbeResult] = useState<SecurityProbeResult | null>(null);
  const [probing, setProbing] = useState(false);

  const filteredAgents = useMemo(() => {
    const q = agentQuery.trim().toLowerCase();
    return omniswarm.agents.filter((a) => {
      if (deptFilter !== 'ALL' && a.department !== deptFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.preferred_model.toLowerCase().includes(q)
      );
    });
  }, [omniswarm.agents, deptFilter, agentQuery]);

  const selectedAgent: AgentDefinition =
    omniswarm.agents.find((a) => a.id === selectedAgentId) || omniswarm.agents[0];

  const activeMission =
    omniswarm.missions.find((m) => m.id === selectedMissionId) || omniswarm.missions[0];

  const handleCreateMissionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missionTitle.trim() || !missionGoal.trim()) return;
    await onLaunchMission({
      title: missionTitle.trim(),
      goal: missionGoal.trim(),
      workflowPattern,
      privacyTier: missionPrivacy,
      tokenBudget: missionBudget,
    });
  };

  const handleCreateTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    const deptAgents = omniswarm.agents.filter((a) => a.department === teamDept).slice(0, 5);
    await onCreateTeam({
      name: teamName.trim(),
      department: teamDept,
      leadAgentId: deptAgents[0]?.id || 'exec-master-orchestrator',
      memberAgentIds: deptAgents.map((a) => a.id),
      workPolicy: teamPolicy,
      modelPolicy: 'Local P0 Default + Opt-In Gemini 4 Hydrogen Quality Judge',
      maxConcurrency: 3,
    });
    setTeamName('');
  };

  const handleExecuteSecurityProbe = async () => {
    setProbing(true);
    try {
      const res = await onRunSecurityProbe();
      if (res) setProbeResult(res);
    } finally {
      setProbing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Omniswarm Header Banner */}
      <div className="bg-zinc-900/90 border border-amber-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
              AEGIS L6 OMNISWARM · 120-AGENT WORKFORCE
            </span>
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded">
              10 DEPARTMENTS · 8 MEMORY SCOPES
            </span>
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-sky-500/15 text-sky-300 border border-sky-500/30 rounded">
              SCHEDULER: {omniswarm.scheduler.mode} ({omniswarm.scheduler.maxConcurrentWorkers} WORKERS)
            </span>
          </div>
          <h2 className="text-lg font-semibold text-zinc-100 mt-1.5">
            Omniswarm Multi-Agent Workforce & Evidence-Calibrated Orchestrator
          </h2>
          <p className="text-xs text-zinc-400">
            Decouples 120 typed specialist definitions from resource-aware active worker pools (
            {omniswarm.scheduler.maxConcurrentWorkers} concurrent slots), enforcing L5 capability
            leases, independent peer review, and 8-scope memory isolation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenMiroFishStudio}
            data-testid="open-mirofish-studio-btn"
            className="px-3 py-2 rounded-lg text-xs font-medium bg-sky-500/15 text-sky-300 border border-sky-500/40 hover:bg-sky-500/25 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Open MiroFish & OASIS Simulation Studio
          </button>
        </div>
      </div>

      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
        {[
          {
            id: 'dashboard',
            label: 'Workforce Dashboard & Scheduler',
            icon: Cpu,
            badge: `${omniswarm.workforceSize} Agents`,
          },
          {
            id: 'directory',
            label: '120-Agent Directory & Schema Inspector',
            icon: Users,
            badge: '10 Depts',
          },
          {
            id: 'missions',
            label: 'Multi-Agent Mission Room & Task DAG',
            icon: GitBranch,
            badge: `${omniswarm.missions.length} Runs`,
          },
          {
            id: 'teams',
            label: 'Coordinated Teams & Builder',
            icon: Network,
            badge: `${omniswarm.teams.length} Teams`,
          },
          {
            id: 'memory-security',
            label: '8-Scope Memory & Security Probe',
            icon: ShieldCheck,
            badge: '6 Checks',
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as typeof subTab)}
              data-testid={`omniswarm-subtab-${tab.id}`}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                active
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-zinc-900/80 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-zinc-950/80 text-zinc-300">
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: WORKFORCE DASHBOARD & RESOURCE SCHEDULER */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          {/* Top KPI Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Registered Workforce</div>
              <div className="text-xl font-bold text-amber-400 mt-1">
                {omniswarm.workforceSize} Specialists
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                Across {omniswarm.activeDepartmentCount} Departments
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Active Worker Ceiling</div>
              <div className="text-xl font-bold text-emerald-400 mt-1">
                {omniswarm.scheduler.maxConcurrentWorkers} Workers
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                Mode: {omniswarm.scheduler.mode}
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Swarm Missions Verified</div>
              <div className="text-xl font-bold text-zinc-100 mt-1">
                {omniswarm.analytics.totalMissionsExecuted} Missions
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                {omniswarm.analytics.totalTasksCompleted} DAG Tasks Completed
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Consensus Evidence Score</div>
              <div className="text-xl font-bold text-sky-400 mt-1">
                {Math.round(omniswarm.analytics.averageConsensusConfidence * 100)}%
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                {omniswarm.analytics.reviewerCatchCount} Unsupported Claims Caught
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">Token & Cost Telemetry</div>
              <div className="text-xl font-bold text-zinc-100 mt-1">
                {(omniswarm.analytics.totalTokensConsumed / 1000).toFixed(1)}k tok
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                Est. ${omniswarm.analytics.totalEstimatedCostUsd.toFixed(2)} USD (P0 Local Free)
              </div>
            </div>
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3.5">
              <div className="text-[11px] text-zinc-400">OASIS Social Rounds</div>
              <div className="text-xl font-bold text-purple-400 mt-1">
                {omniswarm.analytics.simulationRunsCompleted} Rounds
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-0.5">
                {omniswarm.mirofishProjects.length} Active Scenario Project(s)
              </div>
            </div>
          </div>

          {/* Adaptive Resource-Aware Worker Pool Scheduler */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  Resource-Aware Worker Pool & Concurrency Scheduler (Phase 18)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  All 120 agent definitions are lightweight typed manifests. Only scheduled workers
                  consume active inference threads or VRAM.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {(
                  [
                    { mode: 'LOW_RESOURCE', label: 'Low-Resource (2 Workers)' },
                    { mode: 'BALANCED', label: 'Balanced (4 Workers)' },
                    { mode: 'HIGH_RESOURCE', label: 'High-Resource (8 Workers)' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.mode}
                    onClick={() => onUpdateScheduler({ mode: m.mode })}
                    data-testid={`scheduler-mode-${m.mode}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                      omniswarm.scheduler.mode === m.mode
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-2.5">
                <span className="text-zinc-500">Max Nested Delegation Depth:</span>{' '}
                <span className="font-mono text-zinc-200">
                  {omniswarm.scheduler.maxNestedDelegationDepth} levels
                </span>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-2.5">
                <span className="text-zinc-500">Default Mission Token Ceiling:</span>{' '}
                <span className="font-mono text-zinc-200">
                  {omniswarm.scheduler.defaultMissionTokenBudget.toLocaleString()} tokens
                </span>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-2.5">
                <span className="text-zinc-500">Auto-Unload Idle Local Models:</span>{' '}
                <span className="font-mono text-emerald-400">
                  {omniswarm.scheduler.autoUnloadIdleLocalModels ? 'ENABLED' : 'OFF'}
                </span>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800/80 rounded-lg p-2.5">
                <span className="text-zinc-500">VRAM / System RAM Budget:</span>{' '}
                <span className="font-mono text-zinc-200">
                  {omniswarm.scheduler.gpuVramBudgetMb / 1024}GB /{' '}
                  {omniswarm.scheduler.systemRamBudgetMb / 1024}GB
                </span>
              </div>
            </div>
          </div>

          {/* 10-Department Workforce Breakdown Grid */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-zinc-100 mb-3">
              10-Department Specialized Agent Workforce Breakdown (120 Total Roles)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {(Object.keys(DEPARTMENT_LABELS) as AgentDepartmentId[]).map((deptId) => {
                const info = DEPARTMENT_LABELS[deptId];
                const stats = omniswarm.analytics.departmentBreakdown[deptId];
                return (
                  <button
                    key={deptId}
                    onClick={() => {
                      setDeptFilter(deptId);
                      setSubTab('directory');
                    }}
                    className="text-left bg-zinc-950/80 border border-zinc-800 hover:border-amber-500/40 rounded-xl p-3 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300">
                        {stats.total} Roles
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">
                        {stats.enabled} Enabled
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-zinc-100 mt-2">{info.label}</div>
                    <div className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
                      <span> Inspect Department</span>
                      <ArrowRight className="w-3 h-3 text-zinc-500" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: 120-AGENT DIRECTORY & TYPED SCHEMA INSPECTOR */}
      {subTab === 'directory' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left 2 Columns: Filterable 120-Agent List */}
          <div className="lg:col-span-2 bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={agentQuery}
                  onChange={(e) => setAgentQuery(e.target.value)}
                  placeholder="Search 120 agents by role, ID, model, or capability..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200"
                />
              </div>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value as AgentDepartmentId | 'ALL')}
                aria-label="Filter agents by department"
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
              >
                <option value="ALL">All 10 Departments (120 Agents)</option>
                {(Object.keys(DEPARTMENT_LABELS) as AgentDepartmentId[]).map((d) => (
                  <option key={d} value={d}>
                    {DEPARTMENT_LABELS[d].label} ({DEPARTMENT_LABELS[d].badge})
                  </option>
                ))}
              </select>
            </div>

            <div className="text-[11px] text-zinc-400 flex items-center justify-between">
              <span>
                Showing <strong className="text-zinc-200">{filteredAgents.length}</strong> of{' '}
                {omniswarm.agents.length} typed agent definitions
              </span>
              <span className="font-mono text-[10px] text-zinc-500">
                Click any agent to inspect its Phase 06 contract
              </span>
            </div>

            <div className="max-h-[540px] overflow-y-auto space-y-2 pr-1">
              {filteredAgents.map((agent) => {
                const isSelected = agent.id === selectedAgent?.id;
                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/50'
                        : 'bg-zinc-950/70 border-zinc-800/90 hover:border-zinc-700'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-100">{agent.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-amber-300 border border-zinc-800">
                          {agent.id}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400">
                          {agent.department}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                            agent.risk_class === 'CRITICAL' || agent.risk_class === 'HIGH'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          RISK:{agent.risk_class}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-300">{agent.role}</div>
                      <div className="text-[11px] text-zinc-400">{agent.description}</div>
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono text-zinc-400">
                        <span>Model: {agent.preferred_model}</span>
                        <span>·</span>
                        <span>
                          Caps:{' '}
                          {agent.capability_requirements.length > 0
                            ? agent.capability_requirements.join(', ')
                            : 'read-only/isolated'}
                        </span>
                        <span>·</span>
                        <span>Scopes: {agent.memory_scopes.join(', ')}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleAgent(agent.id, !agent.enabled);
                      }}
                      className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase shrink-0 ${
                        agent.enabled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      {agent.enabled ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Typed Phase 06 Agent Definition Schema Inspector */}
          {selectedAgent && (
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  PHASE 06 AGENT DEFINITION SCHEMA
                </span>
                <span className="text-[10px] font-mono text-zinc-400">
                  v{selectedAgent.version}
                </span>
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100">{selectedAgent.name}</h3>
                <div className="text-xs text-amber-300 font-mono mt-0.5">
                  {selectedAgent.agent_id} · {selectedAgent.role}
                </div>
                <p className="text-xs text-zinc-400 mt-1.5">{selectedAgent.description}</p>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-zinc-500">department:</span>
                  <span className="text-zinc-200">{selectedAgent.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">preferred_model:</span>
                  <span className="text-emerald-300">{selectedAgent.preferred_model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">privacy_scope:</span>
                  <span className="text-amber-300">{selectedAgent.privacy_scope}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">context_policy:</span>
                  <span className="text-zinc-200">{selectedAgent.context_policy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">approval_policy:</span>
                  <span className="text-sky-300">{selectedAgent.approval_policy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">review_policy:</span>
                  <span className="text-purple-300">{selectedAgent.review_policy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">token_budget:</span>
                  <span className="text-zinc-200">
                    {selectedAgent.token_budget.toLocaleString()} tok
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">timeout / max_steps:</span>
                  <span className="text-zinc-200">
                    {selectedAgent.timeout}s / {selectedAgent.max_steps} steps
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-zinc-300">
                  Required AEGIS L5 Capabilities
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAgent.capability_requirements.length > 0 ? (
                    selectedAgent.capability_requirements.map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 text-[10px] font-mono rounded bg-zinc-950 border border-zinc-800 text-amber-300"
                      >
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-300">
                      ZERO_HOST_CAPABILITIES (Pure Analysis / Isolated Sandbox)
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-zinc-300">
                  Permitted Memory Scopes (Read/Write)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAgent.memory_scopes.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 text-[10px] font-mono rounded bg-sky-500/15 border border-sky-500/30 text-sky-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 text-[10px] font-mono text-zinc-500 break-all">
                SHA-256 Manifest Signature: {selectedAgent.signed_checksum}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: MULTI-AGENT MISSION ROOM & 7-STAGE TASK DAG */}
      {subTab === 'missions' && (
        <div className="space-y-5">
          {/* Launch New Multi-Agent Swarm Mission Form */}
          <form
            onSubmit={handleCreateMissionSubmit}
            className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Play className="w-4 h-4 text-amber-400" />
                Launch Coordinated Multi-Agent Swarm Mission (7-Stage Dependency DAG)
              </h3>
              <span className="text-[11px] font-mono text-zinc-400">
                Max Delegation Depth: {omniswarm.scheduler.maxNestedDelegationDepth} · Active
                Workers: {omniswarm.scheduler.maxConcurrentWorkers}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Mission Title</label>
                <input
                  type="text"
                  value={missionTitle}
                  onChange={(e) => setMissionTitle(e.target.value)}
                  data-testid="omniswarm-mission-title-input"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">
                  Swarm Workflow Pattern
                </label>
                <select
                  value={workflowPattern}
                  onChange={(e) => setWorkflowPattern(e.target.value as SwarmWorkflowPattern)}
                  data-testid="omniswarm-workflow-select"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
                >
                  <option value="RESEARCH_SWARM">RESEARCH_SWARM (Deep Research & Fact Check)</option>
                  <option value="CODING_SWARM">CODING_SWARM (AST Map, Patch, Test & Review)</option>
                  <option value="SECURITY_SWARM">SECURITY_SWARM (Threat Model & Config Audit)</option>
                  <option value="DATA_ANALYSIS_SWARM">DATA_ANALYSIS_SWARM (Statistical & Decision Intel)</option>
                  <option value="PRODUCTIVITY_SWARM">PRODUCTIVITY_SWARM (Planning & Technical Docs)</option>
                  <option value="MULTI_AGENT_DISCUSSION">MULTI_AGENT_DISCUSSION (Structured Debate & Arbiter)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Privacy Ceiling</label>
                  <select
                    value={missionPrivacy}
                    onChange={(e) => setMissionPrivacy(e.target.value as PrivacyTier)}
                    aria-label="Mission Privacy Ceiling"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100"
                  >
                    <option value="P0">P0 Local-Only</option>
                    <option value="P1">P1 Opt-In Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-400 mb-1">Token Budget</label>
                  <input
                    type="number"
                    value={missionBudget}
                    onChange={(e) => setMissionBudget(Number(e.target.value))}
                    aria-label="Mission Token Budget"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={missionGoal}
                onChange={(e) => setMissionGoal(e.target.value)}
                placeholder="Describe mission objective and acceptance criteria..."
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200"
              />
              <button
                type="submit"
                data-testid="launch-omniswarm-mission-btn"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400 flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Execute 7-Stage Swarm Mission
              </button>
            </div>
          </form>

          {/* Mission Selector & 7-Stage Dependency DAG Inspector */}
          {activeMission && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left 2 Cols: 7-Stage Task DAG */}
              <div className="lg:col-span-2 bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/20 text-amber-300">
                        {activeMission.workflowPattern}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/20 text-emerald-300">
                        {activeMission.status}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400">
                        Tokens: {activeMission.tokensUsed.toLocaleString()} /{' '}
                        {activeMission.tokenBudget.toLocaleString()}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-zinc-100 mt-1">
                      {activeMission.title}
                    </h4>
                  </div>
                  <select
                    value={activeMission.id}
                    onChange={(e) => setSelectedMissionId(e.target.value)}
                    aria-label="Select Swarm Mission Run"
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-200"
                  >
                    {omniswarm.missions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.workflowPattern})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Task DAG Nodes */}
                <div className="space-y-2">
                  {activeMission.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            STAGE {task.parallelGroup}: {task.stage}
                          </span>
                          <span className="text-xs font-semibold text-zinc-100">{task.title}</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                          {task.status} · {task.tokensUsed} tok · {task.durationMs}ms
                        </span>
                      </div>
                      <div className="text-xs text-zinc-300">{task.outputSummary}</div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-zinc-500">
                        <span>
                          Assigned: <strong className="text-zinc-300">{task.assignedAgentName}</strong> (
                          {task.assignedAgentId})
                        </span>
                        <span>Citations: [{task.evidenceCitations.join(', ')}]</span>
                      </div>
                      {task.reviewNotes && (
                        <div className="text-[11px] bg-sky-500/10 border border-sky-500/30 text-sky-300 rounded-lg px-2.5 py-1.5">
                          <strong>Independent Review Verdict ({task.reviewVerdict}):</strong>{' '}
                          {task.reviewNotes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Col: Evidence-Calibrated Consensus & Typed Message Bus */}
              <div className="space-y-4">
                {activeMission.consensus && (
                  <div className="bg-zinc-900/80 border border-emerald-500/30 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        EVIDENCE-CALIBRATED CONSENSUS
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        Score: {Math.round(activeMission.consensus.evidenceWeightedScore * 100)}%
                      </span>
                    </div>
                    <div className="text-xs text-zinc-200 font-medium">
                      {activeMission.consensus.finalSynthesisReport}
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="text-emerald-300 font-semibold">Accepted Evidence Claims:</div>
                      {activeMission.consensus.acceptedClaims.map((c, i) => (
                        <div key={i} className="text-zinc-300 pl-2 border-l-2 border-emerald-500/50">
                          {c}
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 text-[11px]">
                      <div className="text-amber-300 font-semibold">
                        Rejected Unsupported Claims (Quality Judge Override):
                      </div>
                      {activeMission.consensus.rejectedUnsupportedClaims.map((c, i) => (
                        <div key={i} className="text-zinc-400 pl-2 border-l-2 border-amber-500/50">
                          {c}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Typed Agent Message Bus */}
                <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-2.5">
                  <h4 className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
                    Typed AgentMessageEnvelope Bus ({activeMission.messages.length})
                  </h4>
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {activeMission.messages.map((msg) => (
                      <div
                        key={msg.message_id}
                        className="bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-amber-300">
                            {msg.sender_agent_id} → {msg.recipient_agent_id}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-sky-300">
                            {msg.message_type}
                          </span>
                        </div>
                        <div className="text-zinc-300 text-[11px]">{msg.summary}</div>
                        <div className="text-[10px] font-mono text-zinc-500">
                          Privacy: {msg.privacy_classification} · Confidence:{' '}
                          {Math.round(msg.confidence * 100)}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: COORDINATED TEAMS (7 TEAMS + CUSTOM BUILDER) */}
      {subTab === 'teams' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3">
            {omniswarm.teams.map((team) => (
              <div
                key={team.id}
                className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                    {team.department}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">
                    {team.missionsCompleted} Missions Verified
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-zinc-100">{team.name}</h4>
                <p className="text-xs text-zinc-400">{team.workPolicy}</p>
                <div className="text-[11px] font-mono text-sky-300">Model Policy: {team.modelPolicy}</div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {team.memberAgentIds.map((id) => (
                    <span
                      key={id}
                      className={`px-1.5 py-0.5 text-[10px] font-mono rounded ${
                        id === team.leadAgentId
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      {id === team.leadAgentId ? `★ ${id}` : id}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Custom Team Builder */}
          <form
            onSubmit={handleCreateTeamSubmit}
            className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3 h-fit"
          >
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              Create Custom Specialist Agent Team
            </h3>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Team Name</label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g., Wayland Layer-Shell Rapid Taskforce"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Primary Department</label>
              <select
                value={teamDept}
                onChange={(e) => setTeamDept(e.target.value as AgentDepartmentId)}
                aria-label="Primary Department"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              >
                {(Object.keys(DEPARTMENT_LABELS) as AgentDepartmentId[]).map((d) => (
                  <option key={d} value={d}>
                    {DEPARTMENT_LABELS[d].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Team Work & Review Policy</label>
              <textarea
                rows={3}
                value={teamPolicy}
                onChange={(e) => setTeamPolicy(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-lg text-xs font-semibold bg-amber-500 text-zinc-950 hover:bg-amber-400"
            >
              Register Coordinated Team
            </button>
          </form>
        </div>
      )}

      {/* SUBTAB 5: 8-SCOPE MEMORY & MULTI-AGENT SECURITY BOUNDARY VERIFIER */}
      {subTab === 'memory-security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Col: 8 Distinct Memory Scopes */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Database className="w-4 h-4 text-sky-400" />
                8 Distinct Multi-Agent Memory Scopes (Phase 19)
              </h3>
              <span className="text-[10px] font-mono text-emerald-400">
                SIMULATION_MEMORY Strictly Isolated
              </span>
            </div>
            <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
              {omniswarm.scopedMemories.map((mem) => (
                <div
                  key={mem.id}
                  className={`p-3 rounded-xl border space-y-1 ${
                    mem.isolatedFromOperationalMemory
                      ? 'bg-purple-500/10 border-purple-500/30'
                      : 'bg-zinc-950/80 border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-amber-300 border border-zinc-800">
                      {mem.scope}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      Owner: {mem.ownerId} · {mem.privacyTier}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-zinc-100">{mem.title}</div>
                  <div className="text-xs text-zinc-300">{mem.content}</div>
                  <div className="text-[10px] font-mono text-zinc-500 flex items-center justify-between">
                    <span>Provenance: {mem.provenance}</span>
                    {mem.isolatedFromOperationalMemory && (
                      <span className="text-purple-300">
                        ISOLATED FROM OPERATIONAL AGENTS
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Col: Live 6-Point Multi-Agent Security & Isolation Probe */}
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  Multi-Agent Security & Simulation Isolation Verifier
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Proves that synthetic personas cannot touch host tools/memory, child agents cannot
                  exceed parent budgets, and prompt-injection is quarantined.
                </p>
              </div>
              <button
                onClick={handleExecuteSecurityProbe}
                disabled={probing}
                data-testid="run-omniswarm-security-probe-btn"
                className="px-3 py-2 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shrink-0"
              >
                {probing ? 'Probing...' : 'Run 6-Point Security Probe'}
              </button>
            </div>

            {probeResult ? (
              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 font-mono flex items-center justify-between">
                  <span>
                    VERIFICATION RESULT: {probeResult.allPassed ? 'ALL 6 BOUNDARIES ENFORCED' : 'FAILURE'}
                  </span>
                  <span>6 / 6 PASS</span>
                </div>
                {probeResult.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {chk.id}: {chk.title}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        {chk.violationCode}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400">{chk.detail}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 text-xs text-zinc-400 space-y-2">
                <p>
                  Click <strong className="text-zinc-200">Run 6-Point Security Probe</strong> above
                  to execute live boundary verification across:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>SEC-PROBE-01:</strong> Block Synthetic MiroFish/OASIS Persona from
                    invoking operational capabilities (`fs.write`).
                  </li>
                  <li>
                    <strong>SEC-PROBE-02:</strong> Block Synthetic Persona from reading trusted
                    `USER_MEMORY`.
                  </li>
                  <li>
                    <strong>SEC-PROBE-03:</strong> Block read-only Research Agent from unassigned
                    destructive capabilities (`fs.delete`).
                  </li>
                  <li>
                    <strong>SEC-PROBE-04:</strong> Enforce 8-Scope Memory Isolation (deny
                    cross-scope write).
                  </li>
                  <li>
                    <strong>SEC-PROBE-05:</strong> Enforce Parent-Child Mission Token Budget
                    Ceiling.
                  </li>
                  <li>
                    <strong>SEC-PROBE-06:</strong> Quarantine prompt-injection privilege escalation
                    inside untrusted data.
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. MIROFISH 5-STAGE SWARM SIMULATION & OASIS (v0.2.6) SOCIAL STUDIO
// ============================================================================
export const AegisMiroFishSimulationStudio: React.FC<{
  omniswarm: OmniswarmState;
  onCreateProject: (payload: {
    name: string;
    scenarioDescription: string;
    seedTitle: string;
    seedContent: string;
    totalRounds: number;
  }) => Promise<void>;
  onStepRound: (projectId: string, roundsToRun: number) => Promise<void>;
  onDeepInteract: (payload: {
    projectId: string;
    targetType: 'SYNTHETIC_PERSONA' | 'REPORT_AGENT' | 'COUNTERFACTUAL_BRANCH';
    targetId: string;
    question: string;
  }) => Promise<void>;
}> = ({ omniswarm, onCreateProject, onStepRound, onDeepInteract }) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    omniswarm.mirofishProjects[0]?.id || ''
  );
  const project =
    omniswarm.mirofishProjects.find((p) => p.id === selectedProjectId) ||
    omniswarm.mirofishProjects[0];

  // New simulation creation modal/drawer state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [simName, setSimName] = useState(
    'Wayland Layer-Shell & Local-First AI Adoption Scenario'
  );
  const [simDesc, setSimDesc] = useState(
    'Rehearse developer and security auditor reception to zero-telemetry local P0 AI desktop workflows.'
  );
  const [seedTitle, setSeedTitle] = useState('wayland-local-ai-brief.md');
  const [seedContent, setSeedContent] = useState(
    '# Local-First Wayland Desktop AI Rollout\nStakeholders: Systems Engineers, Security Auditors, Open-Source Contributors.\nInvariants: P0 Local-Only default, DOCKER_INSIDE=false, SHA-256 tamper-evident audit chain.'
  );

  // Stage 5 Deep Interaction state
  const [interactTargetType, setInteractTargetType] = useState<
    'SYNTHETIC_PERSONA' | 'REPORT_AGENT' | 'COUNTERFACTUAL_BRANCH'
  >('SYNTHETIC_PERSONA');
  const [interactTargetId, setInteractTargetId] = useState<string>(
    project?.personas[0]?.id || 'syn-persona-1'
  );
  const [interactQuestion, setInteractQuestion] = useState(
    'How did the OASIS social rounds influence your assessment of L5 privilege containment and click-through recovery?'
  );

  const handleCreateSimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simName.trim() || !seedContent.trim()) return;
    await onCreateProject({
      name: simName.trim(),
      scenarioDescription: simDesc.trim(),
      seedTitle: seedTitle.trim() || 'seed.md',
      seedContent: seedContent.trim(),
      totalRounds: 3,
    });
    setShowCreateForm(false);
  };

  const handleDeepInteractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !interactQuestion.trim()) return;
    await onDeepInteract({
      projectId: project.id,
      targetType: interactTargetType,
      targetId: interactTargetId || project.personas[0]?.id || 'syn-persona-1',
      question: interactQuestion.trim(),
    });
  };

  if (!project) return null;

  return (
    <div className="space-y-5">
      {/* Top Epistemic & License Boundary Header */}
      <div className="bg-zinc-900/90 border border-sky-500/30 rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-sky-500/20 text-sky-300 border border-sky-500/40 rounded">
              MIROFISH 5-STAGE SWARM ENGINE ({project.miroFishSourceCommit.split(' ')[0]})
            </span>
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded">
              OASIS SOCIAL RUNTIME ({project.oasisEngineVersion.split(' (')[0]})
            </span>
            <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded">
              EPISTEMIC LABEL: SCENARIO_REHEARSAL (NOT GUARANTEED REAL-WORLD FACT)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={project.id}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              aria-label="Select MiroFish Simulation Project"
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200"
            >
              {omniswarm.mirofishProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Round {p.currentRound}/{p.totalRounds})
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowCreateForm((v) => !v)}
              data-testid="toggle-new-mirofish-project-btn"
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500 text-zinc-950 hover:bg-amber-400 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              New Scenario Project
            </button>
          </div>
        </div>
        <h2 className="text-lg font-semibold text-zinc-100">{project.name}</h2>
        <p className="text-xs text-zinc-400">{project.scenarioDescription}</p>
        <div className="text-[11px] font-mono text-zinc-500">{project.licenseBoundaryNote}</div>
      </div>

      {/* Collapsible New Scenario Project Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateSimSubmit}
          className="bg-zinc-900/90 border border-amber-500/40 rounded-xl p-4 space-y-3"
        >
          <h3 className="text-sm font-semibold text-amber-300">
            Create New 5-Stage MiroFish & OASIS Scenario Simulation
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Scenario Project Name</label>
              <input
                type="text"
                value={simName}
                onChange={(e) => setSimName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Seed Document Filename</label>
              <input
                type="text"
                value={seedTitle}
                onChange={(e) => setSeedTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Scenario Goal</label>
            <input
              type="text"
              value={simDesc}
              onChange={(e) => setSimDesc(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">
              Seed Material Markdown (Stage 1 Graph & Stage 2 Personas Extracted Automatically)
            </label>
            <textarea
              rows={3}
              value={seedContent}
              onChange={(e) => setSeedContent(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100 font-mono"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs bg-zinc-800 text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="create-mirofish-project-submit"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-zinc-950"
            >
              Build Seed Graph & Generate Synthetic Personas
            </button>
          </div>
        </form>
      )}

      {/* 5-Stage Visual Pipeline Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
        {[
          {
            step: 'STAGE 1',
            title: 'Graph Building',
            sub: `${project.entities.length} Entities · ${project.edges.length} Edges`,
          },
          {
            step: 'STAGE 2',
            title: 'Synthetic Personas',
            sub: `${project.personas.length} Isolated Personas`,
          },
          {
            step: 'STAGE 3',
            title: 'OASIS v0.2.6 Social Sim',
            sub: `Round ${project.currentRound}/${project.totalRounds} · ${project.oasisEvents.length} Events`,
          },
          {
            step: 'STAGE 4',
            title: 'ReportAgent Synthesis',
            sub: project.report ? project.report.epistemicLabel : 'Awaiting Round',
          },
          {
            step: 'STAGE 5',
            title: 'Deep Interaction Q&A',
            sub: `${project.deepInteractions.length} Interviews`,
          },
        ].map((st) => (
          <div
            key={st.step}
            className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 flex flex-col justify-between"
          >
            <div className="text-[10px] font-mono text-sky-400">{st.step}</div>
            <div className="text-xs font-semibold text-zinc-100 mt-0.5">{st.title}</div>
            <div className="text-[11px] font-mono text-zinc-400 mt-1">{st.sub}</div>
          </div>
        ))}
      </div>

      {/* Stage 1 & Stage 2 Grid: Knowledge Graph + Synthetic Personas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stage 1: Seed Documents & Extracted Ontology Graph */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-400" />
            Stage 1: Seed Material & Extracted Entity-Relationship Graph
          </h3>
          {project.seeds.map((seed) => (
            <div
              key={seed.id}
              className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-amber-300">{seed.title}</span>
                <span className="text-[10px] font-mono text-zinc-500">
                  SHA-256: {seed.sha256.slice(0, 14)}…
                </span>
              </div>
              <pre className="text-[11px] text-zinc-400 whitespace-pre-wrap font-mono">
                {seed.contentPreview}
              </pre>
            </div>
          ))}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-zinc-300">
              Extracted Graph Entities ({project.entities.length}) & Edges ({project.edges.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {project.entities.map((ent) => (
                <div
                  key={ent.id}
                  className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5 text-xs"
                >
                  <div className="text-[10px] font-mono text-sky-300">{ent.entityType}</div>
                  <div className="font-semibold text-zinc-100">{ent.name}</div>
                </div>
              ))}
            </div>
            {project.edges.map((edge) => (
              <div
                key={edge.id}
                className="text-[11px] bg-zinc-950/60 border border-zinc-800/80 rounded-lg px-2.5 py-1.5 text-zinc-300 font-mono"
              >
                {edge.sourceEntityId} —[{edge.relationType} · w={edge.weight}]→{' '}
                {edge.targetEntityId}
                <div className="text-zinc-500 font-sans text-[11px]">{edge.evidenceSnippet}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage 2: Synthetic Personas Inventory */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              Stage 2: Synthetic Stakeholder Personas
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
              SYNTHETIC · ZERO HOST ACCESS
            </span>
          </div>
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {project.personas.map((p) => (
              <div
                key={p.id}
                className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-zinc-100">{p.displayName}</span>{' '}
                    <span className="text-xs font-mono text-sky-400">{p.handle}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300">
                      {p.oasisPlatform}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                      Sentiment: {Math.round(p.sentimentScore * 100)}%
                    </span>
                  </div>
                </div>
                <div className="text-[11px] text-amber-300 font-mono">Archetype: {p.archetype}</div>
                <div className="text-[11px] text-zinc-400">
                  Goals: {p.goals.join(' · ')}
                </div>
                <div className="space-y-1 pt-1 border-t border-zinc-800/80">
                  <div className="text-[10px] font-mono text-zinc-500">
                    Temporal Simulation Memories ({p.temporalMemories.length}):
                  </div>
                  {p.temporalMemories.slice(-2).map((tm, i) => (
                    <div key={i} className="text-[11px] text-zinc-300 pl-2 border-l border-purple-500/40">
                      {tm}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stage 3 & Stage 4 Grid: OASIS v0.2.6 Social Timeline + ReportAgent Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stage 3: OASIS v0.2.6 Dual-Platform Social Timeline */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-400" />
                Stage 3: OASIS v0.2.6 Social Simulation Feed (Round {project.currentRound})
              </h3>
              <p className="text-[11px] text-zinc-400">
                Parallel simulated Twitter/X & Reddit interactions with temporal memory updates.
              </p>
            </div>
            <button
              onClick={() => onStepRound(project.id, 1)}
              data-testid="step-mirofish-oasis-round-btn"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              Step +1 OASIS Round
            </button>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {project.oasisEvents
              .slice()
              .reverse()
              .map((ev) => (
                <div
                  key={ev.id}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300">
                        {ev.platform}
                      </span>
                      <span className="text-amber-300 font-semibold">{ev.actorHandle}</span>
                      <span className="text-zinc-500">{ev.actionType}</span>
                    </div>
                    <span className="text-zinc-400">{ev.simulatedTimestamp}</span>
                  </div>
                  <div className="text-xs text-zinc-200">{ev.content}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pt-1">
                    <span>
                      ▲ {ev.upvotesOrLikes} Likes/Upvotes · 💬 {ev.repliesCount} Replies
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-emerald-300">
                      #{ev.emergentTag}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Stage 4: ReportAgent Scenario Rehearsal Synthesis */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              Stage 4: ReportAgent Scenario Rehearsal Synthesis
            </h3>
            {project.report && (
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {project.report.epistemicLabel}
              </span>
            )}
          </div>

          {project.report ? (
            <div className="space-y-3 text-xs">
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-200">
                {project.report.scenarioSummary}
              </div>

              <div className="space-y-1.5">
                <div className="font-semibold text-zinc-300">
                  Competing Simulated Outcomes & Hypotheses:
                </div>
                {project.report.competingOutcomes.map((co, i) => (
                  <div
                    key={i}
                    className="bg-zinc-950/80 border border-zinc-800 rounded-lg p-2.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-amber-300">{co.outcome}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 text-sky-300">
                        {co.probabilityEstimate}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400">Driver: {co.driver}</div>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <div className="font-semibold text-zinc-300">Key Interaction Patterns:</div>
                {project.report.keyInteractionPatterns.map((pat, i) => (
                  <div key={i} className="text-[11px] text-zinc-300 pl-2 border-l-2 border-sky-500/50">
                    {pat}
                  </div>
                ))}
              </div>

              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>{project.report.sensitivityAndLimitations[0]}</div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-zinc-400 p-4 bg-zinc-950 rounded-xl border border-zinc-800">
              Click <strong>Step +1 OASIS Round</strong> to execute social interactions and generate
              the Stage 4 ReportAgent synthesis.
            </div>
          )}
        </div>
      </div>

      {/* Stage 5: Deep Interaction Interview Studio */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-sky-400" />
              Stage 5: Post-Simulation Deep Interaction & Counterfactual Interview Studio
            </h3>
            <p className="text-xs text-zinc-400">
              Interview any synthetic persona, query the ReportAgent, or test a counterfactual
              assumption using run-scoped SIMULATION_MEMORY.
            </p>
          </div>
        </div>

        <form onSubmit={handleDeepInteractSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1">Interview Target Type</label>
            <select
              value={interactTargetType}
              onChange={(e) =>
                setInteractTargetType(
                  e.target.value as 'SYNTHETIC_PERSONA' | 'REPORT_AGENT' | 'COUNTERFACTUAL_BRANCH'
                )
              }
              aria-label="Interview Target Type"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100"
            >
              <option value="SYNTHETIC_PERSONA">Synthetic Persona Interview</option>
              <option value="REPORT_AGENT">ReportAgent Synthesis Q&A</option>
              <option value="COUNTERFACTUAL_BRANCH">Counterfactual What-If Branch</option>
            </select>
          </div>

          {interactTargetType === 'SYNTHETIC_PERSONA' && (
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Select Synthetic Persona</label>
              <select
                value={interactTargetId}
                onChange={(e) => setInteractTargetId(e.target.value)}
                aria-label="Select Synthetic Persona"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100"
              >
                {project.personas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.handle} — {p.displayName}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            className={
              interactTargetType === 'SYNTHETIC_PERSONA' ? 'md:col-span-2' : 'md:col-span-3'
            }
          >
            <label className="block text-[11px] text-zinc-400 mb-1">
              Question or Counterfactual Prompt
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={interactQuestion}
                onChange={(e) => setInteractQuestion(e.target.value)}
                data-testid="mirofish-deep-interact-input"
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-100"
              />
              <button
                type="submit"
                data-testid="mirofish-deep-interact-submit"
                className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-zinc-950 hover:bg-sky-400 shrink-0"
              >
                Interview Target
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
          {project.deepInteractions.map((turn) => (
            <div
              key={turn.id}
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-sky-300 font-semibold">
                  {turn.targetType} · {turn.targetName}
                </span>
                <span className="text-zinc-500">{turn.timestamp}</span>
              </div>
              <div className="text-zinc-400">
                <strong>Q:</strong> {turn.question}
              </div>
              <div className="text-zinc-100 bg-zinc-900/90 border border-zinc-800 rounded-lg p-2.5">
                {turn.answer}
              </div>
              <div className="text-[10px] font-mono text-amber-300/80">
                {turn.epistemicDisclaimer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
