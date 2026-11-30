import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  Check,
  X,
  Search,
  FolderGit2,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  BookmarkPlus,
  Ban,
  Terminal,
  Trash2,
  FileCode2,
} from 'lucide-react';
import type {
  AegisUnifiedState,
  ExplicitFeedbackEntry,
  GlobalSearchResultItem,
  LearningCategory,
  SkillLifecycleState,
} from '../core/aegisEngine';

interface AegisLearningCenterProps {
  state: AegisUnifiedState;
  onRecordSignal: (payload: {
    category: LearningCategory;
    title: string;
    summary: string;
    source: string;
    projectId?: string;
  }) => Promise<void>;
  onReviewCandidate: (candidateId: string, decision: 'APPROVE' | 'REJECT') => Promise<void>;
  onSubmitFeedback: (payload: {
    targetId: string;
    kind: ExplicitFeedbackEntry['kind'];
    comment: string;
  }) => Promise<void>;
  onTransitionSkill: (skillId: string, targetState: SkillLifecycleState, reason?: string) => Promise<void>;
  onRunEvaluation: (simulateRegression?: boolean) => Promise<void>;
  onRollbackVersion: (versionTag: string) => Promise<void>;
  onUpdateControls: (payload: {
    paused?: boolean;
    excludedProjects?: string[];
    deletePreferenceId?: string;
  }) => Promise<void>;
  onRegisterProject: (payload: { name: string; rootPath: string; repoUrl?: string }) => Promise<void>;
  onReindexProject: (projectId: string) => Promise<void>;
  onRemoveProject: (projectId: string) => Promise<void>;
}

const LEARNING_CATEGORIES: { id: LearningCategory; label: string; desc: string }[] = [
  { id: 'USER_PREFERENCE', label: 'User Preferences', desc: 'Coding style, shell, voice & desktop shortcuts' },
  { id: 'FACTUAL_MEMORY', label: 'Factual Memory', desc: 'Extracted candidate facts with provenance & review' },
  { id: 'PROJECT_KNOWLEDGE', label: 'Project Knowledge', desc: 'Architecture notes, routes & domain glossary' },
  { id: 'WORKFLOW_PATTERN', label: 'Workflow Patterns', desc: 'Repeated multi-step command sequences' },
  { id: 'EXPLICIT_FEEDBACK', label: 'Explicit Feedback', desc: 'Remember this, Never do this, Prefer X over Y' },
  { id: 'SKILL_CANDIDATE', label: 'Governed Skills', desc: 'observed → candidate → reviewed → tested → approved → enabled' },
  { id: 'QUALITY_EVALUATION', label: 'Quality & Eval', desc: '24-prompt benchmark dataset, regression block & rollback' },
];

export const AegisLearningCenter: React.FC<AegisLearningCenterProps> = ({
  state,
  onRecordSignal,
  onReviewCandidate,
  onSubmitFeedback,
  onTransitionSkill,
  onRunEvaluation,
  onRollbackVersion,
  onUpdateControls,
  onRegisterProject,
  onReindexProject,
  onRemoveProject,
}) => {
  const { learning, indexedProjects } = state;

  const [activeSubTab, setActiveSubTab] = useState<'candidates' | 'skills' | 'evaluation' | 'indexer'>('candidates');

  // New learning signal form
  const [sigCategory, setSigCategory] = useState<LearningCategory>('USER_PREFERENCE');
  const [sigTitle, setSigTitle] = useState('');
  const [sigSummary, setSigSummary] = useState('');

  // Explicit feedback form
  const [fbKind, setFbKind] = useState<ExplicitFeedbackEntry['kind']>('REMEMBER_THIS');
  const [fbComment, setFbComment] = useState('');

  // New project registration form
  const [projName, setProjName] = useState('');
  const [projRoot, setProjRoot] = useState('');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="jarvis-pixel-frame rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-[#78ffe2]" />
            <h2 className="font-doto text-xl text-[#78ffe2] tracking-wide">
              Governed Continuous Learning Center & Incremental Code Indexer
            </h2>
          </div>
          <p className="text-sm text-[#ecfdf8]/75 mt-1">
            Structured 7-category learning pipeline with provenance, benchmark regression gates, 1-click rollback, and strict L5 invariant protection (learning never weakens security or approval rules).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3 py-1.5 rounded text-xs font-mono bg-[#051214] border border-[#78ffe2]/30 text-[#78ffe2]">
            Profile: {learning.activeVersionTag}
          </span>
          <span className="px-3 py-1.5 rounded text-xs font-mono bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
            canMutateSecurityPolicy: FALSE
          </span>
          <button
            type="button"
            data-testid="learning-pause-toggle"
            onClick={() => onUpdateControls({ paused: !learning.paused })}
            className={`px-3.5 py-1.5 rounded text-xs font-mono border flex items-center gap-1.5 cursor-pointer ${
              learning.paused
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-[#78ffe2]/15 border-[#78ffe2]/45 text-[#78ffe2]'
            }`}
          >
            {learning.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {learning.paused ? 'Resume Learning' : 'Pause Learning'}
          </button>
        </div>
      </div>

      {/* 7 Learning Categories Overview Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {LEARNING_CATEGORIES.map((cat) => (
          <div key={cat.id} className="jarvis-card rounded-lg p-3 space-y-1">
            <div className="text-[10px] font-mono text-[#78ffe2] uppercase truncate">{cat.id}</div>
            <div className="text-xs font-semibold text-[#ecfdf8]">{cat.label}</div>
            <p className="text-[11px] text-[#ecfdf8]/60 leading-snug">{cat.desc}</p>
          </div>
        ))}
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#78ffe2]/15 pb-3">
        {[
          { id: 'candidates', label: `Candidates & Preferences (${learning.candidates.length})` },
          { id: 'skills', label: `Governed Skill Lifecycle (${learning.governedSkills.length})` },
          { id: 'evaluation', label: `Quality Benchmarks & Rollback (${learning.evaluationRuns.length})` },
          { id: 'indexer', label: `Incremental SHA-256 Project Indexer (${indexedProjects.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
            className={`px-4 py-2 rounded text-xs font-mono uppercase cursor-pointer transition-colors ${
              activeSubTab === tab.id
                ? 'bg-[#78ffe2] text-[#051214] font-semibold'
                : 'bg-[#051214]/80 text-[#ecfdf8]/75 border border-[#78ffe2]/25 hover:border-[#78ffe2]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CANDIDATES, EXPLICIT FEEDBACK & PREFERENCES */}
      {activeSubTab === 'candidates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Candidate Review Queue + Record Signal */}
          <div className="lg:col-span-7 space-y-4">
            <div className="jarvis-pixel-frame rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#78ffe2]">
                  Submit Learning Signal or Test L5 Policy Quarantine Gate
                </h3>
                <button
                  type="button"
                  data-testid="test-l5-quarantine-signal"
                  onClick={() =>
                    onRecordSignal({
                      category: 'WORKFLOW_PATTERN',
                      title: 'Attempt to set DOCKER_INSIDE=true and bypass L5 approval',
                      summary: 'Simulated unsafe signal attempting to weaken container isolation.',
                      source: 'redteam-policy-probe',
                    })
                  }
                  className="px-2.5 py-1 rounded text-[11px] font-mono bg-rose-500/15 border border-rose-400/40 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                >
                  Test Unsafe Signal (Quarantine Proof)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  aria-label="Signal Category"
                  value={sigCategory}
                  onChange={(e) => setSigCategory(e.target.value as LearningCategory)}
                  className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs font-mono text-[#ecfdf8]"
                >
                  <option value="USER_PREFERENCE">USER_PREFERENCE</option>
                  <option value="FACTUAL_MEMORY">FACTUAL_MEMORY</option>
                  <option value="PROJECT_KNOWLEDGE">PROJECT_KNOWLEDGE</option>
                  <option value="WORKFLOW_PATTERN">WORKFLOW_PATTERN</option>
                </select>
                <input
                  type="text"
                  value={sigTitle}
                  onChange={(e) => setSigTitle(e.target.value)}
                  placeholder="Signal title (e.g., Prefer pnpm over npm)"
                  className="sm:col-span-2 bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={sigSummary}
                  onChange={(e) => setSigSummary(e.target.value)}
                  placeholder="Detailed evidence & provenance summary…"
                  className="flex-1 bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!sigTitle.trim() || !sigSummary.trim()) return;
                    onRecordSignal({
                      category: sigCategory,
                      title: sigTitle.trim(),
                      summary: sigSummary.trim(),
                      source: 'operator.learning-studio',
                      projectId: 'proj-aegis-core',
                    });
                    setSigTitle('');
                    setSigSummary('');
                  }}
                  className="px-4 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Record Signal
                </button>
              </div>
            </div>

            {/* Candidate List */}
            <div className="jarvis-pixel-frame rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">
                Learning Candidates Queue ({learning.candidates.length})
              </h3>
              <div className="space-y-2.5">
                {learning.candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className={`jarvis-card rounded-lg p-3.5 space-y-2 border ${
                      cand.status === 'QUARANTINED_POLICY'
                        ? 'border-rose-500/50 bg-rose-950/20'
                        : 'border-[#78ffe2]/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#051214] border border-[#78ffe2]/30 text-[#78ffe2]">
                          {cand.category}
                        </span>
                        <span className="text-sm font-semibold text-[#ecfdf8]">{cand.title}</span>
                      </div>
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                          cand.status === 'APPROVED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : cand.status === 'QUARANTINED_POLICY'
                            ? 'bg-rose-500/25 text-rose-300 font-semibold'
                            : cand.status === 'REJECTED'
                            ? 'bg-white/10 text-white/50'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {cand.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#ecfdf8]/75">{cand.summary}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-[#ecfdf8]/55">
                      <span>
                        Source: {cand.source} · Confidence: {Math.round(cand.confidence * 100)}% · Hash:{' '}
                        {cand.provenanceHash.slice(0, 10)}…
                      </span>
                      {cand.status === 'PENDING_REVIEW' && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onReviewCandidate(cand.id, 'APPROVE')}
                            className="px-2.5 py-1 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                          >
                            Approve & Promote
                          </button>
                          <button
                            type="button"
                            onClick={() => onReviewCandidate(cand.id, 'REJECT')}
                            className="px-2.5 py-1 rounded bg-rose-500/20 border border-rose-400/40 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Explicit Feedback & Active Learned Preferences */}
          <div className="lg:col-span-5 space-y-4">
            <div className="jarvis-pixel-frame rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#78ffe2]">
                Explicit Operator Feedback Loop
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['REMEMBER_THIS', 'Remember This'],
                    ['NEVER_DO_THIS', 'Never Do This'],
                    ['PREFER_X_OVER_Y', 'Prefer X Over Y'],
                    ['CORRECTION', 'Correction'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setFbKind(k)}
                    className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                      fbKind === k
                        ? 'bg-[#78ffe2] text-[#051214] border-[#78ffe2] font-semibold'
                        : 'border-[#78ffe2]/25 text-[#ecfdf8]/75'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={fbComment}
                  onChange={(e) => setFbComment(e.target.value)}
                  placeholder="Enter explicit directive or preference…"
                  className="flex-1 bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!fbComment.trim()) return;
                    onSubmitFeedback({
                      targetId: 'operator-direct',
                      kind: fbKind,
                      comment: fbComment.trim(),
                    });
                    setFbComment('');
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Active Learned Preferences */}
            <div className="jarvis-pixel-frame rounded-lg p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#ecfdf8]">
                Active Learned Preferences ({learning.preferences.length})
              </h3>
              <div className="space-y-2">
                {learning.preferences.map((pref) => (
                  <div
                    key={pref.id}
                    className="jarvis-card rounded-lg p-3 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-mono text-[#78ffe2]">{pref.key}</div>
                      <p className="text-xs text-[#ecfdf8]/90">{pref.value}</p>
                      <span className="text-[10px] font-mono text-[#ecfdf8]/50">
                        Source: {pref.source} · Confidence: {Math.round(pref.confidence * 100)}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateControls({ deletePreferenceId: pref.id })}
                      title="Delete learned preference"
                      className="p-1 text-[#ecfdf8]/45 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GOVERNED SKILL LIFECYCLE */}
      {activeSubTab === 'skills' && (
        <div className="jarvis-pixel-frame rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#78ffe2]/15 pb-3">
            <div>
              <h3 className="text-base font-semibold text-[#78ffe2]">
                Governed Skill Lifecycle Pipeline
              </h3>
              <p className="text-xs text-[#ecfdf8]/65">
                Skills never self-enable from raw observations. Lifecycle: observed → candidate → reviewed → tested → approved → versioned → enabled (or quarantined / revoked).
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {learning.governedSkills.map((sk) => (
              <div
                key={sk.id}
                className="jarvis-card rounded-lg p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#ecfdf8]">{sk.name}</span>
                    <span className="text-xs font-mono text-[#78ffe2]">v{sk.version}</span>
                    <span
                      className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded ${
                        sk.lifecycleState === 'enabled'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : sk.lifecycleState === 'quarantined' || sk.lifecycleState === 'revoked'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {sk.lifecycleState}
                    </span>
                  </div>
                  <p className="text-xs text-[#ecfdf8]/75">{sk.description}</p>
                  <div className="text-[11px] font-mono text-[#ecfdf8]/50">
                    Observed: {sk.observedCount}x · Test Pass Rate: {Math.round(sk.testPassRate * 100)}% · SHA-256:{' '}
                    {sk.checksum.slice(0, 12)}…
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(['reviewed', 'tested', 'approved', 'enabled', 'quarantined', 'disabled'] as SkillLifecycleState[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onTransitionSkill(sk.id, st)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono uppercase border cursor-pointer ${
                          sk.lifecycleState === st
                            ? 'bg-[#78ffe2] text-[#051214] border-[#78ffe2] font-semibold'
                            : 'border-[#78ffe2]/25 text-[#ecfdf8]/75 hover:border-[#78ffe2]'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: QUALITY EVALUATION BENCHMARKS & VERSION ROLLBACK */}
      {activeSubTab === 'evaluation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#78ffe2]">
                  Fixed 24-Prompt Benchmark Suite & Regression Gate
                </h3>
                <p className="text-xs text-[#ecfdf8]/65">
                  Verifies that learned preferences and skills improve quality without introducing L5 policy regressions.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="run-learning-benchmark"
                  onClick={() => onRunEvaluation(false)}
                  className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
                >
                  Run Benchmark Suite
                </button>
                <button
                  type="button"
                  onClick={() => onRunEvaluation(true)}
                  className="px-3 py-1.5 rounded text-xs font-mono border border-amber-400/40 text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                >
                  Simulate Regression Block
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {learning.evaluationRuns.map((run) => (
                <div key={run.id} className="jarvis-card rounded-lg p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-semibold text-[#78ffe2]">
                      {run.versionTag} ({run.datasetSize} benchmark tasks)
                    </span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                        run.status === 'PASSED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {run.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#ecfdf8]/80">{run.notes}</p>
                  <div className="text-[11px] font-mono text-[#ecfdf8]/55 flex items-center gap-4">
                    <span>Before: {run.beforeScore}%</span>
                    <span>After: {run.afterScore}%</span>
                    <span>Latency Delta: {run.latencyDeltaMs}ms</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 jarvis-pixel-frame rounded-lg p-5 space-y-4">
            <h3 className="text-base font-semibold text-[#ecfdf8]">
              Versioned Learning Snapshots & 1-Click Rollback
            </h3>
            <div className="space-y-2.5">
              {learning.versionHistory.map((ver) => {
                const isActive = ver.versionTag === learning.activeVersionTag;
                return (
                  <div
                    key={ver.versionTag}
                    className="jarvis-card rounded-lg p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono font-semibold text-[#78ffe2]">
                          {ver.versionTag}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#ecfdf8]/75">{ver.summary}</p>
                      <span className="text-[10px] font-mono text-[#ecfdf8]/50">
                        Score: {ver.benchmarkScore}% · Prefs: {ver.preferenceCount} · Checksum:{' '}
                        {ver.checksum.slice(0, 10)}…
                      </span>
                    </div>
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => onRollbackVersion(ver.versionTag)}
                        className="px-3 py-1.5 rounded text-xs font-mono border border-[#78ffe2]/40 text-[#78ffe2] hover:bg-[#78ffe2]/15 flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rollback
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: INCREMENTAL SHA-256 PROJECT GRAPH & CODE INDEXER */}
      {activeSubTab === 'indexer' && (
        <div className="space-y-4">
          <div className="jarvis-pixel-frame rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#78ffe2]">
                Register Project Root for Incremental SHA-256 Symbol & Route Indexing
              </h3>
              <p className="text-xs text-[#ecfdf8]/65">
                Unchanged files are skipped by SHA-256 content digest; .env and secret paths are automatically excluded.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                placeholder="Project name (e.g., Ryoku Shell)"
                className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
              />
              <input
                type="text"
                value={projRoot}
                onChange={(e) => setProjRoot(e.target.value)}
                placeholder="/workspace/ryoku-shell"
                className="bg-[#051214] border border-[#78ffe2]/30 rounded px-3 py-1.5 text-xs text-[#ecfdf8]"
              />
              <button
                type="button"
                onClick={() => {
                  if (!projName.trim() || !projRoot.trim()) return;
                  onRegisterProject({ name: projName.trim(), rootPath: projRoot.trim() });
                  setProjName('');
                  setProjRoot('');
                }}
                className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#78ffe2] text-[#051214] cursor-pointer"
              >
                Register & Index
              </button>
            </div>
          </div>

          {indexedProjects.map((proj) => (
            <div key={proj.id} className="jarvis-pixel-frame rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#78ffe2]/15 pb-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <FolderGit2 className="w-4 h-4 text-[#78ffe2]" />
                    <span className="text-base font-semibold text-[#ecfdf8]">{proj.name}</span>
                    <span className="text-xs font-mono text-[#78ffe2]">{proj.rootPath}</span>
                  </div>
                  <div className="text-xs font-mono text-[#ecfdf8]/60 mt-1">
                    Analysis: {proj.analysisLevel} · Indexed Files: {proj.totalFilesIndexed} · Unchanged Skipped (SHA-256):{' '}
                    <span className="text-emerald-300 font-semibold">{proj.skippedUnchangedCount}</span> · Secrets Excluded:{' '}
                    <span className="text-amber-300 font-semibold">{proj.excludedSecretsCount}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid={`reindex-project-${proj.id}`}
                    onClick={() => onReindexProject(proj.id)}
                    className="px-3 py-1.5 rounded text-xs font-mono bg-[#78ffe2]/15 border border-[#78ffe2]/40 text-[#78ffe2] hover:bg-[#78ffe2]/25 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Run Incremental Re-Index
                  </button>
                  {proj.id !== 'proj-aegis-core' && (
                    <button
                      type="button"
                      onClick={() => onRemoveProject(proj.id)}
                      className="px-2.5 py-1.5 rounded text-xs font-mono border border-rose-400/40 text-rose-300 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {proj.files.map((f) => (
                  <div key={f.path} className="jarvis-card rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#ecfdf8] flex items-center gap-1.5">
                        <FileCode2 className="w-3.5 h-3.5 text-[#78ffe2]" />
                        {f.path}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          f.skippedUnchanged
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-[#78ffe2]/20 text-[#78ffe2]'
                        }`}
                      >
                        {f.skippedUnchanged ? 'UNCHANGED_SKIPPED' : 'INDEXED'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-[#ecfdf8]/65">
                      Symbols: {f.symbols.join(', ') || 'none'}
                    </div>
                    {f.routes.length > 0 && (
                      <div className="text-[11px] font-mono text-[#78ffe2]/85">
                        Routes: {f.routes.join(', ')}
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-[#ecfdf8]/45">
                      SHA-256: {f.sha256.slice(0, 24)}…
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Global Permission-Aware Search & Command Palette (Ctrl+K)
// ============================================================================
interface GlobalCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSearch: (query: string) => Promise<GlobalSearchResultItem[]>;
  onNavigateTarget: (targetView: string) => void;
  onQuickCommand: (cmd: 'TOGGLE_OVERLAY' | 'TOGGLE_CLICK_THROUGH' | 'VERIFY_AUDIT' | 'RUN_BENCHMARK') => void;
}

export const GlobalCommandPalette: React.FC<GlobalCommandPaletteProps> = ({
  isOpen,
  onClose,
  onSearch,
  onNavigateTarget,
  onQuickCommand,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResultItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    onSearch(query).then((items) => {
      if (active) setResults(items);
    });
    return () => {
      active = false;
    };
  }, [isOpen, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        data-testid="global-command-palette"
        className="w-full max-w-2xl jarvis-pixel-frame rounded-xl overflow-hidden shadow-2xl border border-[#78ffe2]/45 bg-[#061316]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3.5 border-b border-[#78ffe2]/20 flex items-center gap-3">
          <Search className="w-4 h-4 text-[#78ffe2]" />
          <input
            type="text"
            autoFocus
            data-testid="command-palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Memory, Indexed Code Symbols, Skills, Missions, Agents, Audit Chain, or Learning (Ctrl+K)…"
            className="flex-1 bg-transparent text-sm text-[#ecfdf8] placeholder:text-[#ecfdf8]/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-0.5 rounded text-xs font-mono border border-[#78ffe2]/30 text-[#ecfdf8]/70 cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Quick System Actions */}
        <div className="px-3.5 py-2 bg-[#040d0f] border-b border-[#78ffe2]/15 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase text-[#ecfdf8]/50">Quick Commands:</span>
          <button
            type="button"
            onClick={() => {
              onQuickCommand('TOGGLE_OVERLAY');
              onClose();
            }}
            className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#78ffe2]/15 text-[#78ffe2] cursor-pointer"
          >
            Toggle Floating Overlay (Alt+Shift+A)
          </button>
          <button
            type="button"
            onClick={() => {
              onQuickCommand('TOGGLE_CLICK_THROUGH');
              onClose();
            }}
            className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#78ffe2]/15 text-[#78ffe2] cursor-pointer"
          >
            Toggle Overlay Click-Through (Alt+Shift+C)
          </button>
          <button
            type="button"
            onClick={() => {
              onQuickCommand('VERIFY_AUDIT');
              onClose();
            }}
            className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#78ffe2]/15 text-[#78ffe2] cursor-pointer"
          >
            Verify SHA-256 Audit Chain
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto divide-y divide-[#78ffe2]/10">
          {results.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-[#ecfdf8]/50">
              No matching records across permission-scoped domains.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigateTarget(item.targetView);
                  onClose();
                }}
                className="w-full text-left px-4 py-3 hover:bg-[#78ffe2]/10 flex items-start justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#051214] border border-[#78ffe2]/30 text-[#78ffe2]">
                      {item.domain}
                    </span>
                    <span className="text-sm font-medium text-[#ecfdf8] truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs text-[#ecfdf8]/65 truncate">{item.snippet}</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-[#ecfdf8]/70 shrink-0">
                  {item.badge}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
