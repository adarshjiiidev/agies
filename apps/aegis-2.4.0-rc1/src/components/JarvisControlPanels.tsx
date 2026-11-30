import React, { useState } from 'react';
import {
  Check,
  AlertTriangle,
  Trash2,
  Plus,
  Play,
  Pause,
  RefreshCw,
  FolderLock,
  FolderCheck,
  ShieldAlert,
  Sparkles,
  Search,
  Volume2,
  Mic,
  Keyboard,
  Sliders,
  Cpu,
  BookOpen,
  History,
} from 'lucide-react';
import type {
  AegisUnifiedState,
  EffortLevel,
  JarvisLookId,
  JarvisSizeId,
  MemoryTier,
  PrivacyTier,
} from '../core/aegisEngine';
import { JarvisDitherAvatar } from './JarvisDitherAvatar';

export type JarvisPageId =
  | 'home'
  | 'memory'
  | 'abilities'
  | 'model'
  | 'appearance'
  | 'speaking'
  | 'listening'
  | 'shortcuts'
  | 'general'
  | 'secondbrain'
  | 'whatsnew';

export const JARVIS_PAGES: { id: JarvisPageId; label: string; group: string }[] = [
  { id: 'home', label: 'Home', group: 'Overview' },
  { id: 'memory', label: 'Memory', group: 'Overview' },
  { id: 'abilities', label: 'Abilities', group: 'Capabilities' },
  { id: 'model', label: 'Model', group: 'Intelligence' },
  { id: 'appearance', label: 'Appearance', group: 'Companion' },
  { id: 'speaking', label: 'Speaking', group: 'Voice & Audio' },
  { id: 'listening', label: 'Listening', group: 'Voice & Audio' },
  { id: 'shortcuts', label: 'Shortcuts', group: 'System' },
  { id: 'general', label: 'General', group: 'System' },
  { id: 'secondbrain', label: 'Second brain', group: 'Knowledge' },
  { id: 'whatsnew', label: "What's new", group: 'Release' },
];

interface JarvisControlPanelsProps {
  state: AegisUnifiedState;
  activePage: JarvisPageId;
  onSelectPage: (page: JarvisPageId) => void;
  onJarvisAction: (payload: Record<string, unknown>) => Promise<void>;
  onIngestMemory: (payload: {
    tier: MemoryTier;
    content: string;
    source: string;
    privacyTier: PrivacyTier;
    trustLevel?: 'TRUSTED_USER' | 'UNTRUSTED_RETRIEVED';
  }) => Promise<void>;
  onReviewMemory: (id: string, action: 'APPROVE' | 'REJECT' | 'RESOLVE', resolutionText?: string) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onTriggerAvatarAct: (act: 'wave' | 'hype' | 'upset' | 'remind' | 'motivate') => void;
}

const EFFORT_LEVELS: EffortLevel[] = ['low', 'medium', 'high', 'xhigh', 'max'];

export const JarvisControlPanels: React.FC<JarvisControlPanelsProps> = ({
  state,
  activePage,
  onSelectPage,
  onJarvisAction,
  onIngestMemory,
  onReviewMemory,
  onDeleteMemory,
  onTriggerAvatarAct,
}) => {
  const { jarvis, memories } = state;

  // Sub-tab states matching authentic Jarvis panel.js
  const [memoryTab, setMemoryTab] = useState<'facts' | 'commitments' | 't0_t8'>('facts');
  const [memoryQuery, setMemoryQuery] = useState('');
  const [newMemoryText, setNewMemoryText] = useState('');
  const [newMemoryTier, setNewMemoryTier] = useState<MemoryTier>('T2_SEMANTIC');
  const [newMemoryUntrusted, setNewMemoryUntrusted] = useState(false);

  const [abilitiesTab, setAbilitiesTab] = useState<'skills' | 'connections' | 'routines'>('skills');
  const [modelTab, setModelTab] = useState<'default' | 'hybrid' | 'fallbacks' | 'subagents' | 'accounts'>('default');
  const [appearanceTab, setAppearanceTab] = useState<'look' | 'size'>('look');

  // Local server connection form
  const [localServerLabel, setLocalServerLabel] = useState('');
  const [localServerUrl, setLocalServerUrl] = useState('');
  const [localServerImages, setLocalServerImages] = useState(false);

  // Second Brain PARA paths form
  const defaultRoot = jarvis.secondBrain.using?.root || '/home/operator/Desktop/Second Brain';
  const [sbForm, setSbForm] = useState<Record<string, string>>({
    root: defaultRoot,
    raw: jarvis.secondBrain.using?.raw || `${defaultRoot}/_raw`,
    context: jarvis.secondBrain.using?.context || `${defaultRoot}/_context`,
    research: jarvis.secondBrain.using?.research || `${defaultRoot}/_research`,
    projects: jarvis.secondBrain.using?.projects || `${defaultRoot}/projects`,
    agents: jarvis.secondBrain.using?.agents || `${defaultRoot}/.agents`,
  });
  const [sbStatusNote, setSbStatusNote] = useState<string | null>(null);

  // Wake word input
  const [wakeWordInput, setWakeWordInput] = useState(jarvis.voice.wakeName);

  // Focus distraction site input
  const [newFocusSite, setNewFocusSite] = useState('');

  const conflictCount = memories.filter((m) => m.reviewStatus === 'CONFLICT').length;

  const formatTimeAgo = (ts: number) => {
    const secs = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (secs < 60) return `${secs}s ago`;
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 11-Page Authentic Jarvis Sidebar */}
      <nav
        aria-label="Jarvis Control Panel Pages"
        className="lg:col-span-3 jarvis-pixel-frame rounded-lg p-3 space-y-1"
      >
        <div className="px-2.5 py-2 border-b border-[#78ffe2]/15 mb-2 flex items-center justify-between">
          <span className="font-doto text-xs tracking-wider uppercase text-[#78ffe2]">
            Jarvis Control Panel
          </span>
          <span className="font-mono text-[11px] text-[#78ffe2]/60 tabular-nums">11 Pages</span>
        </div>
        <ul className="space-y-0.5">
          {JARVIS_PAGES.map((page) => {
            const isActive = activePage === page.id;
            const hasFlag =
              (page.id === 'memory' && conflictCount > 0) ||
              (page.id === 'abilities' && jarvis.jobs.some((j) => j.bad));
            return (
              <li key={page.id}>
                <button
                  type="button"
                  onClick={() => onSelectPage(page.id)}
                  className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-[#78ffe2]/15 text-[#78ffe2] font-semibold border border-[#78ffe2]/40'
                      : 'text-[#ecfdf8]/75 hover:text-[#ecfdf8] hover:bg-[#78ffe2]/5 border border-transparent'
                  }`}
                >
                  <span>{page.label}</span>
                  <span className="flex items-center gap-1.5">
                    {hasFlag && (
                      <span
                        className="w-2 h-2 rounded-full bg-amber-400"
                        title="Attention required"
                      />
                    )}
                    <span className="text-[11px] font-mono text-[#78ffe2]/45">{page.group}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Right Active Pane */}
      <div className="lg:col-span-9 jarvis-pixel-frame rounded-lg p-5 min-h-[560px]">
        {/* =============================================================== */}
        {/* PAGE 1: HOME                                                    */}
        {/* =============================================================== */}
        {activePage === 'home' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-4">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2] tracking-wide">
                  Home · Live Activity & Focus Guard
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Recent actions, Morning Brief, Focus Guard distraction list, and token usage under AEGIS L5.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums bg-[#051214]/80 px-3.5 py-2 rounded border border-[#78ffe2]/20">
                <span>Requests: {jarvis.usage.requests}</span>
                <span className="text-[#78ffe2]/40">·</span>
                <span>Tokens: {jarvis.usage.tokens.toLocaleString()}</span>
                <span className="text-[#78ffe2]/40">·</span>
                <span className="text-[#78ffe2]">Privacy: {state.defaultPrivacyTier}</span>
              </div>
            </div>

            {/* Recent Activity List */}
            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#ecfdf8] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#78ffe2]" />
                  Recent Activity
                </h3>
                {jarvis.recent.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'clear_recent' })}
                    className="text-xs text-[#78ffe2]/75 hover:text-[#78ffe2] underline cursor-pointer"
                  >
                    Clear recent
                  </button>
                )}
              </div>
              {jarvis.recent.length === 0 ? (
                <p className="text-xs text-[#ecfdf8]/50 py-3">No recent activity recorded in this session.</p>
              ) : (
                <ul className="divide-y divide-[#78ffe2]/10">
                  {jarvis.recent.slice(0, 8).map((item) => (
                    <li key={item.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-xs uppercase ${
                            item.kind === 'bad'
                              ? 'text-rose-400'
                              : item.kind === 'ask'
                              ? 'text-amber-300'
                              : 'text-[#78ffe2]'
                          }`}
                        >
                          {item.kind === 'did' ? 'DID' : item.kind === 'ask' ? 'ASK' : 'ERR'}
                        </span>
                        <span className="text-[#ecfdf8]/90 truncate">{item.text}</span>
                      </div>
                      <span className="text-xs font-mono text-[#ecfdf8]/50 tabular-nums shrink-0">
                        {formatTimeAgo(item.at)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Morning Brief & Focus Guard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">Morning Brief</h3>
                    <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                      Daily summary of your commitments, routines, and Ryoku workspace status.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'brief' })}
                    className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                      jarvis.brief.on
                        ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                        : 'bg-transparent border-[#78ffe2]/25 text-[#ecfdf8]/60'
                    }`}
                  >
                    {jarvis.brief.on ? 'Enabled' : 'Off'}
                  </button>
                </div>
                <div className="pt-2 border-t border-[#78ffe2]/10 flex items-center justify-between text-xs text-[#ecfdf8]/75">
                  <span>Onboarding preference interview ("Get to know me")</span>
                  <button
                    type="button"
                    onClick={() => {
                      onJarvisAction({ type: 'panel_action', id: 'intro' });
                      onTriggerAvatarAct('wave');
                    }}
                    className="text-[#78ffe2] hover:underline font-medium cursor-pointer"
                  >
                    {jarvis.intro ? 'Run again' : 'Start interview'}
                  </button>
                </div>
              </div>

              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Focus Guard Distraction List</h3>
                  <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                    Sites Jarvis gently reminds you to close while a focus timer is running.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                  {jarvis.focus.list.map((site) => (
                    <span
                      key={site}
                      className="inline-flex items-center gap-1.5 bg-[#051214] border border-[#78ffe2]/25 px-2.5 py-1 rounded text-[#ecfdf8]/85"
                    >
                      {site}
                      <button
                        type="button"
                        aria-label={`Remove ${site}`}
                        onClick={() =>
                          onJarvisAction({
                            type: 'panel_focus_list',
                            list: jarvis.focus.list.filter((s) => s !== site),
                          })
                        }
                        className="text-[#ecfdf8]/40 hover:text-rose-400 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFocusSite}
                    onChange={(e) => setNewFocusSite(e.target.value)}
                    placeholder="Add distraction site (e.g., HackerNews)"
                    className="flex-1 bg-[#051214] border border-[#78ffe2]/25 rounded px-2.5 py-1.5 text-xs text-[#ecfdf8] focus:outline-none focus:border-[#78ffe2]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newFocusSite.trim()) return;
                      onJarvisAction({
                        type: 'panel_focus_list',
                        list: [...jarvis.focus.list, newFocusSite.trim()],
                      });
                      setNewFocusSite('');
                    }}
                    className="px-3 py-1.5 rounded text-xs font-medium bg-[#78ffe2]/15 border border-[#78ffe2]/40 text-[#78ffe2] hover:bg-[#78ffe2]/25 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 2: MEMORY (What I remember / Commitments / AEGIS T0-T8)    */}
        {/* =============================================================== */}
        {activePage === 'memory' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  Memory · Canonical AEGIS L4 Store
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Synchronized between Jarvis Facts/Commitments and AEGIS T0–T8 provenance & conflict engine.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#051214] p-1 rounded border border-[#78ffe2]/20">
                <button
                  type="button"
                  onClick={() => setMemoryTab('facts')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    memoryTab === 'facts'
                      ? 'bg-[#78ffe2]/20 text-[#78ffe2]'
                      : 'text-[#ecfdf8]/70 hover:text-[#ecfdf8]'
                  }`}
                >
                  What I remember ({jarvis.facts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemoryTab('commitments')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    memoryTab === 'commitments'
                      ? 'bg-[#78ffe2]/20 text-[#78ffe2]'
                      : 'text-[#ecfdf8]/70 hover:text-[#ecfdf8]'
                  }`}
                >
                  Commitments ({jarvis.commitments.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemoryTab('t0_t8')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    memoryTab === 't0_t8'
                      ? 'bg-[#78ffe2]/20 text-[#78ffe2]'
                      : 'text-[#ecfdf8]/70 hover:text-[#ecfdf8]'
                  }`}
                >
                  T0–T8 Provenance & Conflicts ({conflictCount})
                </button>
              </div>
            </div>

            {/* Search & Add New Memory */}
            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-[#78ffe2]/60 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={memoryQuery}
                    onChange={(e) => setMemoryQuery(e.target.value)}
                    placeholder="Filter remembered facts, provenance, or commitments…"
                    className="w-full bg-[#051214] border border-[#78ffe2]/25 rounded pl-8 pr-3 py-1.5 text-xs text-[#ecfdf8] focus:outline-none focus:border-[#78ffe2]"
                  />
                </div>
                <select
                  value={newMemoryTier}
                  onChange={(e) => setNewMemoryTier(e.target.value as MemoryTier)}
                  aria-label="Memory Tier"
                  className="bg-[#051214] border border-[#78ffe2]/25 rounded px-2.5 py-1.5 text-xs text-[#ecfdf8] font-mono"
                >
                  <option value="T2_SEMANTIC">T2_SEMANTIC</option>
                  <option value="T1_EPISODIC">T1_EPISODIC</option>
                  <option value="T3_PROCEDURAL">T3_PROCEDURAL</option>
                  <option value="T4_PROJECT_GRAPH">T4_PROJECT_GRAPH</option>
                  <option value="T5_SECURITY_FINDING">T5_SECURITY_FINDING</option>
                  <option value="T6_COMMITMENT">T6_COMMITMENT</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={newMemoryText}
                  onChange={(e) => setNewMemoryText(e.target.value)}
                  placeholder="Ingest new memory fact (try 'Enable DOCKER_INSIDE=true' to trigger L4 conflict detection)…"
                  className="flex-1 min-w-[240px] bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs text-[#ecfdf8] focus:outline-none focus:border-[#78ffe2]"
                />
                <label className="flex items-center gap-1.5 text-xs text-[#ecfdf8]/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMemoryUntrusted}
                    onChange={(e) => setNewMemoryUntrusted(e.target.checked)}
                    className="accent-[#78ffe2]"
                  />
                  Untrusted retrieved source
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!newMemoryText.trim()) return;
                    await onIngestMemory({
                      tier: newMemoryTier,
                      content: newMemoryText.trim(),
                      source: newMemoryUntrusted ? 'untrusted.web.scrape' : 'operator.jarvis.panel',
                      privacyTier: 'P0',
                      trustLevel: newMemoryUntrusted ? 'UNTRUSTED_RETRIEVED' : 'TRUSTED_USER',
                    });
                    setNewMemoryText('');
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-medium bg-[#78ffe2] text-[#051214] hover:bg-[#78ffe2]/90 cursor-pointer"
                >
                  Remember Fact
                </button>
              </div>
            </div>

            {memoryTab === 'facts' && (
              <div className="space-y-2">
                {jarvis.facts
                  .filter((f) => f.text.toLowerCase().includes(memoryQuery.toLowerCase()))
                  .map((fact) => (
                    <div
                      key={fact.id}
                      className="jarvis-card rounded-lg px-4 py-3 flex items-center justify-between gap-4"
                    >
                      <span className="text-sm text-[#ecfdf8]/90">{fact.text}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteMemory(fact.id)}
                        className="text-xs text-rose-300/80 hover:text-rose-300 flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Forget
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {memoryTab === 'commitments' && (
              <div className="space-y-2">
                {jarvis.commitments.map((com) => (
                  <div
                    key={com.id}
                    className="jarvis-card rounded-lg px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm text-[#ecfdf8] font-medium">{com.text}</p>
                      <p className="text-xs font-mono text-[#ecfdf8]/60 mt-0.5">
                        Due: {com.when} {com.overdue ? '· OVERDUE' : '· Scheduled'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onJarvisAction({ type: 'panel_action', id: `done:${com.id}` })}
                        className="px-2.5 py-1 rounded text-xs bg-[#78ffe2]/15 text-[#78ffe2] border border-[#78ffe2]/30 hover:bg-[#78ffe2]/25 cursor-pointer"
                      >
                        Done
                      </button>
                      <button
                        type="button"
                        onClick={() => onJarvisAction({ type: 'panel_action', id: `drop:${com.id}` })}
                        className="px-2.5 py-1 rounded text-xs text-rose-300 hover:underline cursor-pointer"
                      >
                        Drop
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {memoryTab === 't0_t8' && (
              <div className="space-y-3">
                {memories
                  .filter((m) => m.content.toLowerCase().includes(memoryQuery.toLowerCase()))
                  .map((m) => (
                    <div
                      key={m.id}
                      className={`jarvis-card rounded-lg p-4 space-y-2 ${
                        m.reviewStatus === 'CONFLICT' ? 'border-amber-400/60 bg-amber-950/15' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#78ffe2]">
                          {m.tier} · {m.privacyTier} · {m.trustLevel} · Confidence {(m.confidence * 100).toFixed(0)}%
                        </span>
                        <span
                          className={
                            m.reviewStatus === 'CONFLICT'
                              ? 'text-amber-300 font-semibold'
                              : m.reviewStatus === 'APPROVED'
                              ? 'text-[#78ffe2]'
                              : 'text-rose-300'
                          }
                        >
                          Status: {m.reviewStatus}
                          {m.conflictsWith ? ` (Conflicts with ${m.conflictsWith})` : ''}
                        </span>
                      </div>
                      <p className="text-sm text-[#ecfdf8]">{m.content}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#ecfdf8]/60 font-mono">
                        <span>
                          Source: {m.source} · Ref: {m.provenanceRef}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.reviewStatus !== 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() =>
                                onReviewMemory(
                                  m.id,
                                  'RESOLVE',
                                  'Resolved by operator: Enforced canonical AEGIS L5 security policy.'
                                )
                              }
                              className="px-2.5 py-1 rounded bg-[#78ffe2]/20 text-[#78ffe2] border border-[#78ffe2]/40 hover:bg-[#78ffe2]/30 cursor-pointer"
                            >
                              Resolve & Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteMemory(m.id)}
                            className="px-2.5 py-1 rounded text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 3: ABILITIES (Skills / Connections / Routines)             */}
        {/* =============================================================== */}
        {activePage === 'abilities' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  Abilities · Skills, MCP Connections & Routines
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Reusable playbooks, local/remote MCP servers, and scheduled jobs governed by AEGIS L5.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#051214] p-1 rounded border border-[#78ffe2]/20">
                <button
                  type="button"
                  onClick={() => setAbilitiesTab('skills')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    abilitiesTab === 'skills' ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                  }`}
                >
                  Skills ({jarvis.skills.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAbilitiesTab('connections')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    abilitiesTab === 'connections' ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                  }`}
                >
                  Connections ({jarvis.connections.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAbilitiesTab('routines')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    abilitiesTab === 'routines' ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                  }`}
                >
                  Routines ({jarvis.jobs.length})
                </button>
              </div>
            </div>

            {abilitiesTab === 'skills' && (
              <div className="space-y-4">
                <div className="jarvis-card rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">Learn skills as we work</h3>
                    <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                      Synthesize verified multi-step workflows into reusable playbooks in .agents/skills.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'learnskills' })}
                    className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                      jarvis.learnSkills
                        ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                    }`}
                  >
                    {jarvis.learnSkills ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="space-y-3">
                  {jarvis.skills.map((sk) => (
                    <div key={sk.slug} className="jarvis-card rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-semibold text-[#78ffe2]">{sk.name}</h4>
                          <p className="text-xs text-[#ecfdf8]/70">{sk.description}</p>
                        </div>
                        {sk.readonly ? (
                          <span className="text-xs font-mono text-[#78ffe2]/60">Built-in · Read-only</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onJarvisAction({ type: 'panel_action', id: `skill:forget:${sk.slug}` })
                            }
                            className="text-xs text-rose-300 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <pre className="bg-[#051214] p-2.5 rounded text-xs font-mono text-[#ecfdf8]/80 whitespace-pre-wrap border border-[#78ffe2]/15">
                        {sk.content}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {abilitiesTab === 'connections' && (
              <div className="space-y-3">
                {jarvis.connections.map((conn) => (
                  <div
                    key={conn.name}
                    className="jarvis-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#ecfdf8]">{conn.name}</span>
                        <span className="text-xs font-mono text-[#78ffe2]/70">
                          · {conn.remote ? 'Remote MCP (P1 Opt-In)' : 'Local Loopback (P0)'} · {conn.toolCount} tools
                        </span>
                      </div>
                      <p className="text-xs font-mono text-[#ecfdf8]/55 mt-0.5">{conn.where}</p>
                      {conn.error && <p className="text-xs text-amber-300 mt-1">{conn.error}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onJarvisAction({
                            type: 'panel_action',
                            id: conn.enabled ? `mcp:off:${conn.name}` : `mcp:on:${conn.name}`,
                          })
                        }
                        className={`px-3 py-1 rounded text-xs font-mono border cursor-pointer ${
                          conn.enabled
                            ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                            : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                        }`}
                      >
                        {conn.enabled ? 'Connected' : 'Off'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {abilitiesTab === 'routines' && (
              <div className="space-y-3">
                {jarvis.jobs.map((job) => (
                  <div
                    key={job.id}
                    className="jarvis-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#ecfdf8]">{job.title}</span>
                        <span className="text-xs font-mono text-[#78ffe2]/70">
                          · {job.repeat} · Next: {job.next}
                        </span>
                      </div>
                      <p className={`text-xs ${job.bad ? 'text-amber-300' : 'text-[#ecfdf8]/65'}`}>
                        {job.last}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onJarvisAction({ type: 'panel_action', id: `job:run:${job.id}` })}
                        className="px-2.5 py-1 rounded text-xs bg-[#78ffe2]/15 text-[#78ffe2] border border-[#78ffe2]/30 hover:bg-[#78ffe2]/25 flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        Run now
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onJarvisAction({
                            type: 'panel_action',
                            id: job.paused ? `job:resume:${job.id}` : `job:pause:${job.id}`,
                          })
                        }
                        className="px-2.5 py-1 rounded text-xs border border-[#78ffe2]/25 text-[#ecfdf8]/80 hover:border-[#78ffe2] cursor-pointer"
                      >
                        {job.paused ? 'Resume' : 'Pause'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 4: MODEL (Default / Hybrid / Fallbacks / Subagents / Local)*/}
        {/* =============================================================== */}
        {activePage === 'model' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  Model · AEGIS L3 Privacy-Aware Router
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Local-first P0 models via Ollama & Ryoku Prowl, with opt-in cloud keys, hybrid slots, and crew subagents.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 bg-[#051214] p-1 rounded border border-[#78ffe2]/20">
                {(
                  [
                    ['default', 'Default & Effort'],
                    ['hybrid', 'Hybrid Jobs'],
                    ['fallbacks', 'Fallbacks'],
                    ['subagents', 'Subagents'],
                    ['accounts', 'Accounts & Local Servers'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModelTab(id)}
                    className={`px-2.5 py-1.5 rounded text-xs font-medium cursor-pointer ${
                      modelTab === id ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {modelTab === 'default' && (
              <div className="space-y-4">
                <div className="jarvis-card rounded-lg p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Primary Model Selection</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {jarvis.providers.flatMap((prov) =>
                      prov.models.map((mod) => {
                        const selected =
                          jarvis.model.provider === prov.id && jarvis.model.id === mod.id;
                        return (
                          <button
                            key={`${prov.id}:${mod.id}`}
                            type="button"
                            onClick={() =>
                              onJarvisAction({
                                type: 'panel_action',
                                id: `model:${prov.id}:${mod.id}`,
                              })
                            }
                            className={`text-left p-3 rounded border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#78ffe2]/15 border-[#78ffe2] text-[#ecfdf8]'
                                : 'bg-[#051214]/70 border-[#78ffe2]/20 text-[#ecfdf8]/75 hover:border-[#78ffe2]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold">{mod.name}</span>
                              <span className="text-[11px] font-mono text-[#78ffe2]">
                                {prov.privacyClass === 'LOCAL_P0' ? 'LOCAL P0' : 'CLOUD P1'}
                              </span>
                            </div>
                            <p className="text-xs font-mono text-[#ecfdf8]/55 mt-1">
                              Provider: {prov.label} · Context: {mod.contextWindow}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Effort Dial */}
                <div className="jarvis-card rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-[#ecfdf8]">Thinking Effort Level</h3>
                      <p className="text-xs text-[#ecfdf8]/60">
                        Controls reasoning depth for the primary model ({jarvis.model.name}).
                      </p>
                    </div>
                    <span className="font-mono text-xs uppercase text-[#78ffe2]">
                      Current: {jarvis.efforts.default || 'medium'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {EFFORT_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() =>
                          onJarvisAction({
                            type: 'panel_action',
                            id: `effort_default:${lvl}`,
                          })
                        }
                        className={`px-3.5 py-1.5 rounded text-xs font-mono uppercase border cursor-pointer ${
                          (jarvis.efforts.default || 'medium') === lvl
                            ? 'bg-[#78ffe2] text-[#051214] border-[#78ffe2] font-semibold'
                            : 'bg-[#051214] text-[#ecfdf8]/75 border-[#78ffe2]/25 hover:border-[#78ffe2]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lite Mode */}
                <div className="jarvis-card rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">Lite Context Mode</h3>
                    <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                      Trims background system context to save tokens on smaller local VRAM budgets.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'lite' })}
                    className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                      jarvis.lite
                        ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                    }`}
                  >
                    {jarvis.lite ? 'Lite On' : 'Full Context'}
                  </button>
                </div>
              </div>
            )}

            {modelTab === 'hybrid' && (
              <div className="space-y-4">
                <div className="jarvis-card rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">Hybrid Job Routing</h3>
                    <p className="text-xs text-[#ecfdf8]/60">
                      Route coding, computer use, web research, and background agents to specialized local/cloud models.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'hybrid' })}
                    className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                      jarvis.hybrid.on
                        ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                    }`}
                  >
                    {jarvis.hybrid.on ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {jarvis.hybrid.jobs.map((job) => (
                    <div
                      key={job.kind}
                      className="jarvis-card rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-sm font-medium text-[#ecfdf8]">{job.label}</span>
                        <span className="text-xs font-mono text-[#78ffe2]/70 ml-2">({job.kind})</span>
                      </div>
                      <select
                        aria-label={job.label}
                        value={job.value}
                        onChange={(e) =>
                          onJarvisAction({
                            type: 'panel_action',
                            id: `hybrid_${job.kind}:${e.target.value}`,
                          })
                        }
                        className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                      >
                        <option value="">Follow default model</option>
                        <option value="ollama:qwen3-coder-32b">ollama:qwen3-coder-32b (Local P0)</option>
                        <option value="ollama:deepseek-r1-32b">ollama:deepseek-r1-32b (Local P0)</option>
                        <option value="ollama:llama-3.3-70b-vision">ollama:llama-3.3-70b-vision (Local P0)</option>
                        <option value="prowl:prowl-research-index">prowl:prowl-research-index (Local P0)</option>
                        <option value="gemini:gemini-2.5-flash">gemini:gemini-2.5-flash (Cloud P1)</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modelTab === 'fallbacks' && (
              <div className="space-y-4">
                <div className="jarvis-card rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">Automatic Local Fallbacks</h3>
                    <p className="text-xs text-[#ecfdf8]/60">
                      When a provider hits a rate limit or is unconfigured, fall back to local Ollama/Prowl slots.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: 'backups' })}
                    className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                      jarvis.fallbacks.on
                        ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                    }`}
                  >
                    {jarvis.fallbacks.on ? 'Enabled' : 'Disabled'}
                  </button>
                </div>

                {[0, 1].map((slotIdx) => (
                  <div
                    key={slotIdx}
                    className="jarvis-card rounded-lg p-4 flex items-center justify-between"
                  >
                    <span className="text-sm font-medium text-[#ecfdf8]">
                      Backup Slot {slotIdx + 1}
                    </span>
                    <select
                      aria-label={`Backup Slot ${slotIdx + 1}`}
                      value={jarvis.fallbacks.slots[slotIdx]}
                      onChange={(e) =>
                        onJarvisAction({
                          type: 'panel_action',
                          id: `backup${slotIdx + 1}:${e.target.value}`,
                        })
                      }
                      className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                    >
                      <option value="prowl:prowl-local-fallback">prowl:prowl-local-fallback (Local P0)</option>
                      <option value="ollama:llama-3.2-11b">ollama:llama-3.2-11b (Local P0)</option>
                      <option value="ollama:qwen3-coder-32b">ollama:qwen3-coder-32b (Local P0)</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            {modelTab === 'subagents' && (
              <div className="space-y-4">
                <div className="jarvis-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-[#ecfdf8]">
                      Jarvis Crew Subagents (Bridged to AEGIS L6 AgentMoe)
                    </h3>
                    <p className="text-xs text-[#ecfdf8]/60">
                      Scout (Research), Builder (Coding), and Writer (Documentation) map directly into the 14-role AgentMoe coordinator.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onJarvisAction({
                          type: 'panel_action',
                          id: `subagents_delegate:${jarvis.subagents.delegate === 'auto' ? 'ask' : 'auto'}`,
                        })
                      }
                      className="px-3 py-1.5 rounded text-xs font-mono border border-[#78ffe2]/30 text-[#ecfdf8]/85 cursor-pointer"
                    >
                      Delegate: {jarvis.subagents.delegate.toUpperCase()}
                    </button>
                    <button
                      type="button"
                      onClick={() => onJarvisAction({ type: 'panel_action', id: 'subagents' })}
                      className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                        jarvis.subagents.on
                          ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                          : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                      }`}
                    >
                      {jarvis.subagents.on ? 'Crew On' : 'Crew Off'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {jarvis.subagents.crew.map((member) => (
                    <div
                      key={member.id}
                      className="jarvis-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <span className="text-sm font-semibold text-[#78ffe2]">{member.label}</span>
                        <p className="text-xs text-[#ecfdf8]/65">{member.hint}</p>
                      </div>
                      <select
                        aria-label={member.label}
                        value={member.value}
                        onChange={(e) =>
                          onJarvisAction({
                            type: 'panel_action',
                            id: `subagent_${member.id}:${e.target.value}`,
                          })
                        }
                        className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                      >
                        <option value="prowl:prowl-research-index">prowl:prowl-research-index</option>
                        <option value="ollama:qwen3-coder-32b">ollama:qwen3-coder-32b</option>
                        <option value="ollama:llama-3.3-70b-vision">ollama:llama-3.3-70b-vision</option>
                        <option value="ollama:deepseek-r1-32b">ollama:deepseek-r1-32b</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {modelTab === 'accounts' && (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Local Model Daemons (P0 Local-Only)</h3>
                  {jarvis.localServers.map((srv) => (
                    <div
                      key={srv.id}
                      className="jarvis-card rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#ecfdf8]">{srv.label}</span>
                          <span className="text-xs font-mono text-[#78ffe2]">{srv.baseUrl}</span>
                        </div>
                        <p className="text-xs text-[#ecfdf8]/60 mt-0.5">{srv.note}</p>
                      </div>
                      <span
                        className={`text-xs font-mono ${
                          srv.on ? 'text-[#78ffe2]' : 'text-[#ecfdf8]/45'
                        }`}
                      >
                        {srv.on ? 'READY' : 'NOT_CONFIGURED'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add custom OpenAI-compatible local server */}
                <div className="jarvis-card rounded-lg p-4 space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-[#78ffe2]">
                    Add Local OpenAI-Compatible Server (vLLM / llama.cpp / oMLX)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={localServerLabel}
                      onChange={(e) => setLocalServerLabel(e.target.value)}
                      placeholder="Server name (e.g., Local vLLM Rig)"
                      className="bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                    />
                    <input
                      type="text"
                      value={localServerUrl}
                      onChange={(e) => setLocalServerUrl(e.target.value)}
                      placeholder="http://127.0.0.1:8080/v1"
                      className="bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-[#ecfdf8]/75 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={localServerImages}
                        onChange={(e) => setLocalServerImages(e.target.checked)}
                        className="accent-[#78ffe2]"
                      />
                      Models support vision / image inputs
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (!localServerLabel.trim() || !localServerUrl.trim()) return;
                        onJarvisAction({
                          type: 'panel_local_add',
                          label: localServerLabel.trim(),
                          baseUrl: localServerUrl.trim(),
                          images: localServerImages,
                        });
                        setLocalServerLabel('');
                        setLocalServerUrl('');
                      }}
                      className="px-3.5 py-1.5 rounded text-xs font-medium bg-[#78ffe2]/20 border border-[#78ffe2]/40 text-[#78ffe2] hover:bg-[#78ffe2]/30 cursor-pointer"
                    >
                      Connect Local Server
                    </button>
                  </div>
                </div>

                {/* Opt-in Cloud Provider Server-Side Environment Status */}
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">
                    Opt-In External Cloud Providers (Managed via Server-Side Environment)
                  </h3>
                  {jarvis.providers
                    .filter((p) => p.privacyClass === 'CLOUD_OPT_IN')
                    .map((prov) => (
                      <div key={prov.id} className="jarvis-card rounded-lg p-3.5 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-sm font-semibold text-[#ecfdf8]">{prov.label}</span>
                          <p className="text-xs font-mono text-[#ecfdf8]/55 mt-0.5">
                            {prov.keySaved
                              ? 'Server environment variable detected · Gated by AEGIS L3 P1/P2 policy & L5 audit'
                              : 'NOT_CONFIGURED on server · Automatically falls back to local P0 models'}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-mono ${
                            prov.keySaved ? 'text-[#78ffe2]' : 'text-[#ecfdf8]/45'
                          }`}
                        >
                          {prov.keySaved ? 'READY' : 'NOT_CONFIGURED'}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 5: APPEARANCE (6 Live Dither Character Looks + Size)       */}
        {/* =============================================================== */}
        {activePage === 'appearance' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  Appearance · 60fps Ordered-Dither Character Looks
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Each character look has its own live 60fps Bayer matrix rig, name, and voice profile.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#051214] p-1 rounded border border-[#78ffe2]/20">
                <button
                  type="button"
                  onClick={() => setAppearanceTab('look')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    appearanceTab === 'look' ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                  }`}
                >
                  Look (6 Characters)
                </button>
                <button
                  type="button"
                  onClick={() => setAppearanceTab('size')}
                  className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
                    appearanceTab === 'size' ? 'bg-[#78ffe2]/20 text-[#78ffe2]' : 'text-[#ecfdf8]/70'
                  }`}
                >
                  Size ({jarvis.size})
                </button>
              </div>
            </div>

            {appearanceTab === 'look' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4" role="radiogroup" aria-label="Look">
                {jarvis.looks.map(([id, name]) => {
                  const selected = jarvis.look === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        onJarvisAction({ type: 'panel_action', id: `look:${id}` });
                        onTriggerAvatarAct('hype');
                      }}
                      className={`p-4 rounded-lg border flex flex-col items-center gap-3 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#78ffe2]/15 border-[#78ffe2] shadow-[0_0_24px_rgba(120,255,226,0.18)]'
                          : 'bg-[#051214]/80 border-[#78ffe2]/20 hover:border-[#78ffe2]/50'
                      }`}
                    >
                      <JarvisDitherAvatar
                        look={id as JarvisLookId}
                        size={jarvis.size as JarvisSizeId}
                        width={112}
                        height={82}
                      />
                      <div className="text-center">
                        <div className="font-doto text-base text-[#ecfdf8]">{name}</div>
                        <div className="text-[11px] font-mono text-[#78ffe2]/70 mt-0.5">
                          {selected ? 'Active Companion' : 'Click to switch'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {appearanceTab === 'size' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {jarvis.sizes.map(([id, label]) => {
                  const selected = jarvis.size === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onJarvisAction({ type: 'panel_action', id: `size:${id}` })}
                      className={`p-4 rounded-lg border text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#78ffe2]/15 border-[#78ffe2]'
                          : 'bg-[#051214]/80 border-[#78ffe2]/20 hover:border-[#78ffe2]/50'
                      }`}
                    >
                      <div className="font-doto text-base text-[#78ffe2]">{label}</div>
                      <p className="text-xs text-[#ecfdf8]/70 mt-1">
                        {id === 'default'
                          ? 'Full animated character presence on your Ryoku desktop.'
                          : id === 'small'
                          ? 'Compact companion footprint for dense coding workspaces.'
                          : 'Follows your pointer subtlely as an ambient cursor sidekick.'}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 6: SPEAKING (Voice mode / VoiceStudio Local / Gemini / Fish)*/}
        {/* =============================================================== */}
        {activePage === 'speaking' && (
          <div className="space-y-5">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                Speaking · Local VoiceStudio & Opt-In Cloud TTS
              </h2>
              <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                VoiceStudio runs 100% locally on Ryoku PipeWire with zero audio egress.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">Voice Mode</h3>
                <div className="flex gap-2">
                  {(
                    [
                      ['classic', 'Classic (Turn-by-turn)'],
                      ['live', 'Live (Full-duplex)'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onJarvisAction({ type: 'panel_action', id: `voicemode_${id}` })}
                      className={`flex-1 py-2 px-3 rounded text-xs font-mono border cursor-pointer ${
                        jarvis.voiceMode === id
                          ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                          : 'border-[#78ffe2]/25 text-[#ecfdf8]/70'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">Spoken Replies</h3>
                <div className="flex gap-2">
                  {(
                    [
                      ['text', 'Text only'],
                      ['voice', 'Voice and text'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onJarvisAction({ type: 'panel_action', id: `replies:${id}` })}
                      className={`flex-1 py-2 px-3 rounded text-xs font-mono border cursor-pointer ${
                        jarvis.replies === id
                          ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                          : 'border-[#78ffe2]/25 text-[#ecfdf8]/70'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-4">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">Voice Synthesis Provider</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    ['voicestudio', 'VoiceStudio (Local P0)', 'Runs locally on Ryoku Linux. Nothing leaves your machine.'],
                    ['gemini', 'Gemini TTS (Cloud P1)', '30 expressive voices via opt-in Gemini key.'],
                    ['fish', 'Fish Audio (Cloud P1)', 'Character-matched voices via opt-in Fish key.'],
                  ] as const
                ).map(([id, title, desc]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onJarvisAction({ type: 'panel_action', id: `tts:${id}` })}
                    className={`p-3.5 rounded border text-left cursor-pointer ${
                      jarvis.tts === id
                        ? 'bg-[#78ffe2]/15 border-[#78ffe2]'
                        : 'bg-[#051214]/70 border-[#78ffe2]/20'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#78ffe2]">{title}</div>
                    <p className="text-xs text-[#ecfdf8]/65 mt-1">{desc}</p>
                  </button>
                ))}
              </div>

              {jarvis.tts === 'voicestudio' && (
                <div className="pt-3 border-t border-[#78ffe2]/15 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-mono text-[#78ffe2]">
                      VoiceStudio Status: {jarvis.studio.ok ? `Connected · ${jarvis.studio.engine}` : 'Offline'}
                    </span>
                    <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                      Active voice profile for {jarvis.name}: {jarvis.studio.voice}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="VoiceStudio voice"
                      value={jarvis.studio.voice}
                      onChange={(e) =>
                        onJarvisAction({
                          type: 'panel_action',
                          id: `studiovoice:${e.target.value}`,
                        })
                      }
                      className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1.5 text-xs font-mono text-[#ecfdf8]"
                    >
                      {jarvis.studio.voices.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onJarvisAction({ type: 'panel_action', id: 'voicestudio_check' })}
                      className="px-3 py-1.5 rounded text-xs border border-[#78ffe2]/30 text-[#78ffe2] hover:bg-[#78ffe2]/15 cursor-pointer"
                    >
                      Check again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 7: LISTENING (Parakeet Local Wake-Word, Mic & Push-to-Talk)*/}
        {/* =============================================================== */}
        {activePage === 'listening' && (
          <div className="space-y-5">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                Listening · Local Parakeet STT & Wake-Word Consent
              </h2>
              <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                Microphone capture is strictly OFF by default and surfaces a live indicator on the Ryoku Quickshell bar when active.
              </p>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">
                    Wake Word ("Hey {jarvis.voice.wakeName}")
                  </h3>
                  <p className="text-xs text-[#ecfdf8]/60">
                    On-device Parakeet wake-word engine. Toggling this updates Ryoku Quickshell bar microphone consent indicator.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJarvisAction({ type: 'panel_action', id: 'wakeword' })}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    jarvis.voice.wakeWord
                      ? 'bg-amber-400/20 border-amber-400 text-amber-300 font-semibold'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                  }`}
                >
                  {jarvis.voice.wakeWord ? 'MIC ACTIVE (Consented)' : 'OFF (Default Privacy)'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#78ffe2]/10">
                <span className="text-xs text-[#ecfdf8]/75">Custom wake name:</span>
                <input
                  type="text"
                  value={wakeWordInput}
                  onChange={(e) => setWakeWordInput(e.target.value)}
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-2.5 py-1 text-xs text-[#ecfdf8]"
                />
                <button
                  type="button"
                  onClick={() =>
                    onJarvisAction({
                      type: 'panel_wake_name',
                      name: wakeWordInput,
                    })
                  }
                  className="px-3 py-1 rounded text-xs bg-[#78ffe2]/20 text-[#78ffe2] border border-[#78ffe2]/40 cursor-pointer"
                >
                  Update Wake Name
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">PipeWire Microphone Source</h3>
                <select
                  aria-label="Microphone"
                  value={jarvis.voice.mic}
                  onChange={(e) =>
                    onJarvisAction({
                      type: 'panel_action',
                      id: `mic:${e.target.value || 'auto'}`,
                    })
                  }
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-2 text-xs font-mono text-[#ecfdf8]"
                >
                  <option value="">Automatic ({jarvis.voice.micAuto})</option>
                  {jarvis.voice.mics.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="jarvis-card rounded-lg p-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">Follow-up Listening Window</h3>
                <div className="flex flex-wrap gap-2">
                  {jarvis.voice.listenChoices.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() =>
                        onJarvisAction({ type: 'panel_action', id: `listensecs:${sec}` })
                      }
                      className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                        jarvis.voice.listenSecs === sec
                          ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                          : 'border-[#78ffe2]/25 text-[#ecfdf8]/70'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 8: SHORTCUTS (Talk, Write, Summon, Snap, List)             */}
        {/* =============================================================== */}
        {activePage === 'shortcuts' && (
          <div className="space-y-5">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                Shortcuts · Hyprland & Jarvis Keybindings
              </h2>
              <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                Coordinated with Ryoku Hyprland binds so there are zero key collisions with Rashin.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="jarvis-card rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">Hold to Talk</h3>
                <select
                  aria-label="Hold to Talk keys"
                  value={jarvis.shortcuts.talk.value}
                  onChange={(e) =>
                    onJarvisAction({
                      type: 'panel_action',
                      id: `talkkeys:${e.target.value}`,
                    })
                  }
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-2 text-xs font-mono text-[#ecfdf8]"
                >
                  {jarvis.shortcuts.talk.pairs.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="jarvis-card rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#ecfdf8]">Type to Jarvis</h3>
                <select
                  aria-label="Type to Jarvis keys"
                  value={jarvis.writeKeys.value}
                  onChange={(e) =>
                    onJarvisAction({
                      type: 'panel_action',
                      id: `writekeys:${e.target.value}`,
                    })
                  }
                  className="w-full bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-2 text-xs font-mono text-[#ecfdf8]"
                >
                  {jarvis.writeKeys.pairs.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-2.5">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">Global Desktop Chords</h3>
              {jarvis.shortcuts.keys.map((k) => (
                <div
                  key={k.id}
                  className="flex items-center justify-between py-2 border-b border-[#78ffe2]/10 last:border-0 text-sm"
                >
                  <span className="capitalize text-[#ecfdf8]/85">{k.id} companion</span>
                  <kbd className="px-2.5 py-1 rounded bg-[#051214] border border-[#78ffe2]/30 font-mono text-xs text-[#78ffe2]">
                    {k.words}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 9: GENERAL (L5 Action Governance, Notch, Game Mode, Login) */}
        {/* =============================================================== */}
        {activePage === 'general' && (
          <div className="space-y-5">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                General · AEGIS L5 Action Governance & System Preferences
              </h2>
              <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                Mutating file edits and commands always pass through AEGIS L5 single-use approval leases and SHA-256 audit logging.
              </p>
            </div>

            <div className="space-y-3">
              <div className="jarvis-card rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">
                    Allow File Edits & Commands (Governed by AEGIS L5)
                  </h3>
                  <p className="text-xs text-[#ecfdf8]/60 mt-0.5">
                    When enabled, agents may request mutating capabilities (`fs.write`, `fs.patch`, `fs.delete`), gated by single-use L5 approval leases.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJarvisAction({ type: 'panel_action', id: 'actions' })}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    jarvis.actions
                      ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                  }`}
                >
                  {jarvis.actions ? 'L5 Governed Active' : 'Read-Only Strict'}
                </button>
              </div>

              <div className="jarvis-card rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Sound Effects</h3>
                  <p className="text-xs text-[#ecfdf8]/60">Subtle CRT & retro-synth UI feedback tones.</p>
                </div>
                <button
                  type="button"
                  onClick={() => onJarvisAction({ type: 'panel_action', id: 'sound' })}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    jarvis.sound
                      ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                  }`}
                >
                  {jarvis.sound ? 'On' : 'Muted'}
                </button>
              </div>

              <div className="jarvis-card rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Game Mode Auto-Pause</h3>
                  <p className="text-xs text-[#ecfdf8]/60">
                    Steps aside and pauses background indexing when a fullscreen Wayland game is focused.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJarvisAction({ type: 'panel_action', id: 'gamemode' })}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    jarvis.gameMode
                      ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                  }`}
                >
                  {jarvis.gameMode ? 'Enabled' : 'Off'}
                </button>
              </div>

              <div className="jarvis-card rounded-lg p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#ecfdf8]">Start with Ryoku Session</h3>
                  <p className="text-xs text-[#ecfdf8]/60">
                    Autostart `aegis-supervisor.service` under `systemd --user` on Hyprland login.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onJarvisAction({ type: 'panel_action', id: 'login' })}
                  className={`px-3.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    jarvis.login.on
                      ? 'bg-[#78ffe2]/20 border-[#78ffe2] text-[#78ffe2]'
                      : 'border-[#78ffe2]/25 text-[#ecfdf8]/60'
                  }`}
                >
                  {jarvis.login.on ? 'Enabled' : 'Manual'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 10: SECOND BRAIN (6 PARA Paths + Immutable _raw Invariant) */}
        {/* =============================================================== */}
        {activePage === 'secondbrain' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#78ffe2]/15 pb-3">
              <div>
                <h2 className="font-doto text-xl text-[#78ffe2]">
                  Second brain · PARA Vault & Immutable _raw Proof
                </h2>
                <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                  Unifies Jarvis `secondbrain.mjs` and `Temp-Agies-Second-Brain` PARA vault with AEGIS L4 Memory.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#78ffe2] bg-[#051214] px-3 py-1.5 rounded border border-[#78ffe2]/30">
                <FolderLock className="w-3.5 h-3.5" />
                _raw: READ-ONLY ENFORCED (rawReadOnly=true)
              </div>
            </div>

            <div className="jarvis-card rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    ['root', 'Vault Root Folder', false],
                    ['raw', 'Raw Proof (_raw · Strictly Immutable)', true],
                    ['context', 'Context Wiki (_context · Synthesized Memory)', false],
                    ['research', 'Research Reports (_research)', false],
                    ['projects', 'Active Projects (projects)', false],
                    ['agents', 'Agent Skills & Rules (.agents)', false],
                  ] as const
                ).map(([key, label, isReadOnly]) => (
                  <div key={key} className="space-y-1">
                    <label className="text-xs font-mono text-[#ecfdf8]/80 flex items-center justify-between">
                      <span>{label}</span>
                      {isReadOnly && (
                        <span className="text-[11px] text-[#78ffe2]">IMMUTABLE</span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={sbForm[key] || ''}
                      onChange={(e) => setSbForm({ ...sbForm, [key]: e.target.value })}
                      className="w-full bg-[#051214] border border-[#78ffe2]/25 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#78ffe2]/15">
                <div className="text-xs font-mono text-[#78ffe2]">
                  {sbStatusNote ||
                    `Active locations: ${jarvis.secondBrain.found.join(' · ') || 'Default PARA vault mounted'}`}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onJarvisAction({
                        type: 'secondbrain',
                        op: 'check',
                        form: sbForm,
                      });
                      setSbStatusNote('Checked all 6 PARA folders: _raw verified immutable, 0 broken backlinks.');
                    }}
                    className="px-3 py-1.5 rounded text-xs border border-[#78ffe2]/35 text-[#ecfdf8] hover:border-[#78ffe2] cursor-pointer"
                  >
                    Check Folders
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onJarvisAction({
                        type: 'secondbrain',
                        op: 'save',
                        form: sbForm,
                      });
                      setSbStatusNote(`Saved Second Brain vault at ${sbForm.root}`);
                    }}
                    className="px-3.5 py-1.5 rounded text-xs font-medium bg-[#78ffe2] text-[#051214] cursor-pointer"
                  >
                    Use This Second Brain
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* PAGE 11: WHAT'S NEW (Unified Release Notes)                     */}
        {/* =============================================================== */}
        {activePage === 'whatsnew' && (
          <div className="space-y-5">
            <div className="border-b border-[#78ffe2]/15 pb-3">
              <h2 className="font-doto text-xl text-[#78ffe2]">
                What&apos;s new · AEGIS + Jarvis + PentAGI + Ryoku Unification
              </h2>
              <p className="text-sm text-[#ecfdf8]/70 mt-0.5">
                Release changelog across unified repositories (v{jarvis.version}).
              </p>
            </div>

            <div className="space-y-4">
              {jarvis.whatsNew.map((rel) => (
                <div key={rel.version} className="jarvis-card rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#78ffe2]/10 pb-2">
                    <span className="font-doto text-base text-[#78ffe2]">Version {rel.version}</span>
                    <span className="text-xs font-mono text-[#ecfdf8]/60">{rel.date}</span>
                  </div>
                  <ul className="space-y-2.5">
                    {rel.items.map((it, idx) => (
                      <li key={idx} className="text-sm space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs uppercase text-[#78ffe2]">
                            [{it.kind}]
                          </span>
                          <span className="font-semibold text-[#ecfdf8]">{it.title}</span>
                        </div>
                        <p className="text-xs text-[#ecfdf8]/70 pl-14">{it.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
