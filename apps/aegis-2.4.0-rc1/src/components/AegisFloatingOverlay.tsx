import React, { useState, useRef } from 'react';
import {
  Eye,
  EyeOff,
  MousePointerClick,
  Sparkles,
  Maximize2,
  Minimize2,
  Send,
  Shield,
  Sliders,
  Layers,
  Move,
  Check,
  X,
  Lock,
} from 'lucide-react';
import type { AegisUnifiedState, OverlayConfig, PrivacyTier } from '../core/aegisEngine';

interface AegisFloatingOverlayProps {
  state: AegisUnifiedState;
  geminiConfigured: boolean;
  onUpdateOverlay: (patch: Partial<OverlayConfig> & { toggleContextId?: string }) => Promise<void>;
  onSendGeminiStream: (input: {
    prompt: string;
    model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
    privacyTier: PrivacyTier;
    onDelta: (chunk: string) => void;
  }) => Promise<{ reply: string; blockedError?: string }>;
  onOpenMainWindowTab?: (tab: string) => void;
}

export const AegisFloatingOverlay: React.FC<AegisFloatingOverlayProps> = ({
  state,
  geminiConfigured,
  onUpdateOverlay,
  onSendGeminiStream,
  onOpenMainWindowTab,
}) => {
  const { overlay, jarvis } = state;

  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState<'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'>(
    'gemini-4-hydrogen'
  );
  const [selectedPrivacy, setSelectedPrivacy] = useState<PrivacyTier>('P1');
  const [streamingText, setStreamingText] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  // Dragging state (docked to bottom-right by default so it never obscures top navigation tabs)
  const [pos, setPos] = useState<{ right: number; top: number }>({
    right: 24,
    top: 660,
  });
  const dragRef = useRef<{ startX: number; startY: number; startRight: number; startTop: number } | null>(null);

  if (!overlay.enabled || !overlay.visible) {
    return null;
  }

  const handleMouseDownHeader = (e: React.MouseEvent) => {
    if (overlay.clickThrough) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startRight: pos.right,
      startTop: pos.top,
    };

    const handleMouseMove = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = ev.clientX - dragRef.current.startX;
      const dy = ev.clientY - dragRef.current.startY;
      setPos({
        right: Math.max(12, Math.min(window.innerWidth - 360, dragRef.current.startRight - dx)),
        top: Math.max(48, Math.min(window.innerHeight - 140, dragRef.current.startTop + dy)),
      });
    };

    const handleMouseUp = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handlePromptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isStreaming) return;
    const text = prompt.trim();
    setPrompt('');
    setErrorNote(null);
    setStreamingText('');
    setIsStreaming(true);

    if (overlay.mode === 'compact') {
      await onUpdateOverlay({ mode: 'expanded' });
    }

    try {
      const res = await onSendGeminiStream({
        prompt: text,
        model: selectedModel,
        privacyTier: selectedPrivacy,
        onDelta: (delta) => {
          setStreamingText((prev) => prev + delta);
        },
      });
      if (res.blockedError) {
        setErrorNote(res.blockedError);
      }
    } catch (err) {
      setErrorNote(err instanceof Error ? err.message : 'Interaction stream error');
    } finally {
      setIsStreaming(false);
    }
  };

  const alpha = Math.max(0.3, Math.min(1, overlay.opacity / 100));
  const lastAssistantTurn = [...state.chatHistory].reverse().find((t) => t.role === 'assistant');

  return (
    <aside
      aria-label="AEGIS Always-Floating Transparent Overlay"
      data-testid="aegis-floating-overlay"
      data-click-through={overlay.clickThrough ? 'true' : 'false'}
      data-input-region={overlay.waylandInputRegionMode}
      style={{
        right: `${pos.right}px`,
        top: `${pos.top}px`,
        width:
          overlay.mode === 'compact'
            ? '375px'
            : overlay.mode === 'expanded'
            ? '430px'
            : '500px',
        backgroundColor: `rgba(6, 17, 20, ${alpha})`,
        backdropFilter: overlay.blurEnabled ? 'blur(16px)' : 'none',
      }}
      className={`fixed z-40 rounded-xl border transition-all duration-150 shadow-2xl ${
        overlay.clickThrough
          ? 'pointer-events-none border-amber-400/50 shadow-amber-950/30'
          : 'pointer-events-auto border-[#78ffe2]/45 shadow-black/80'
      }`}
    >
      {/* Top Drag & Status Header */}
      <div
        onMouseDown={handleMouseDownHeader}
        className="px-3.5 py-2.5 border-b border-[#78ffe2]/20 flex items-center justify-between gap-2 cursor-move select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              overlay.clickThrough
                ? 'bg-amber-400 animate-pulse'
                : isStreaming
                ? 'bg-[#78ffe2] animate-ping'
                : 'bg-emerald-400'
            }`}
          />
          <span className="font-doto text-xs tracking-wider uppercase text-[#78ffe2] truncate">
            {jarvis.name} · Floating Overlay
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#051214]/90 border border-[#78ffe2]/25 text-[#ecfdf8]/80">
            {overlay.opacity}%
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* Mode Cycle: Compact / Expanded / Full */}
          <button
            type="button"
            data-testid="overlay-mode-toggle"
            onClick={() =>
              onUpdateOverlay({
                mode:
                  overlay.mode === 'compact'
                    ? 'expanded'
                    : overlay.mode === 'expanded'
                    ? 'full'
                    : 'compact',
              })
            }
            title="Cycle Compact / Expanded Gemini Chat / Full Layer-Shell Inspector"
            className="p-1 rounded hover:bg-[#78ffe2]/15 text-[#78ffe2] cursor-pointer"
          >
            {overlay.mode === 'compact' ? (
              <Maximize2 className="w-3.5 h-3.5" />
            ) : (
              <Minimize2 className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Click-Through Toggle */}
          <button
            type="button"
            data-testid="overlay-enable-click-through"
            onClick={() =>
              onUpdateOverlay({
                clickThrough: !overlay.clickThrough,
                interactive: overlay.clickThrough,
              })
            }
            title="Enable Click-Through Mode (passes mouse clicks to underlying windows; recover with Alt+Shift+C or top bar)"
            className={`px-2 py-0.5 rounded text-[10px] font-mono border flex items-center gap-1 cursor-pointer ${
              overlay.clickThrough
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-[#78ffe2]/15 border-[#78ffe2]/40 text-[#78ffe2] hover:bg-[#78ffe2]/25'
            }`}
          >
            <MousePointerClick className="w-3 h-3" />
            {overlay.clickThrough ? 'Pass-Through' : 'Click-Through'}
          </button>

          {/* Hide Overlay */}
          <button
            type="button"
            data-testid="overlay-hide-btn"
            onClick={() => onUpdateOverlay({ visible: false })}
            title="Hide Floating Overlay (Alt+Shift+A to restore)"
            className="p-1 rounded hover:bg-rose-500/20 text-[#ecfdf8]/60 hover:text-rose-300 cursor-pointer"
          >
            <EyeOff className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Click-Through Banner when active */}
      {overlay.clickThrough && (
        <div className="px-3.5 py-2 bg-amber-500/15 border-b border-amber-400/30 text-[11px] font-mono text-amber-200 flex items-center justify-between">
          <span>CLICK-THROUGH ACTIVE · Clicks pass to underlying window</span>
          <span className="font-semibold">Recover: Alt+Shift+C or Top Bar</span>
        </div>
      )}

      {/* Body Content */}
      <div className="p-3.5 space-y-3">
        {/* Opacity & Wayland Layer Bar */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-2 text-[#ecfdf8]/75 font-mono text-[11px] flex-1">
            <Sliders className="w-3.5 h-3.5 text-[#78ffe2]" />
            <span>Glass</span>
            <input
              type="range"
              aria-label="Overlay Glass Opacity"
              data-testid="overlay-opacity-slider"
              min={30}
              max={100}
              value={overlay.opacity}
              onChange={(e) => onUpdateOverlay({ opacity: Number(e.target.value) })}
              className="w-24 accent-[#78ffe2] cursor-pointer"
            />
          </label>
          <div className="flex items-center gap-1">
            {[45, 78, 95].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onUpdateOverlay({ opacity: preset })}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
                  overlay.opacity === preset
                    ? 'bg-[#78ffe2] text-[#051214] border-[#78ffe2] font-semibold'
                    : 'border-[#78ffe2]/25 text-[#ecfdf8]/70 hover:border-[#78ffe2]'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        {/* Expanded or Full Mode: Context Bundle & Gemini Interactions Stream */}
        {(overlay.mode === 'expanded' || overlay.mode === 'full') && (
          <div className="space-y-2.5">
            {/* Context Bundle Pills (Toggleable before sending to Gemini) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#ecfdf8]/60">
                <span>Attached L4 Context Bundle (Click to toggle):</span>
                <span className="text-[#78ffe2]">
                  {geminiConfigured ? 'Gemini Server Key: READY' : 'Local P0 Fallback'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {overlay.contextBundle.map((ctx) => (
                  <button
                    key={ctx.id}
                    type="button"
                    onClick={() => onUpdateOverlay({ toggleContextId: ctx.id })}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono border flex items-center gap-1 cursor-pointer ${
                      ctx.enabled
                        ? 'bg-[#78ffe2]/15 border-[#78ffe2]/45 text-[#78ffe2]'
                        : 'bg-[#051214]/60 border-white/10 text-[#ecfdf8]/40 line-through'
                    }`}
                  >
                    {ctx.enabled ? <Check className="w-2.5 h-2.5" /> : <X className="w-2.5 h-2.5" />}
                    {ctx.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Model & Privacy Gate Selector */}
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Overlay Gemini Interactions Model"
                value={selectedModel}
                onChange={(e) =>
                  setSelectedModel(
                    e.target.value as 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'
                  )
                }
                className="bg-[#051214]/90 border border-[#78ffe2]/30 rounded px-2 py-1 text-[11px] font-mono text-[#ecfdf8]"
              >
                <option value="gemini-4-hydrogen">gemini-4-hydrogen (Flash 4)</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option>
              </select>

              <select
                aria-label="Overlay Privacy Tier"
                value={selectedPrivacy}
                onChange={(e) => setSelectedPrivacy(e.target.value as PrivacyTier)}
                className="bg-[#051214]/90 border border-[#78ffe2]/30 rounded px-2 py-1 text-[11px] font-mono text-[#ecfdf8]"
              >
                <option value="P1">P1 · Opt-In Cloud Allowed</option>
                <option value="P0">P0 · Strict Local-Only (Blocks Cloud)</option>
                <option value="P2">P2 · Anonymized Public</option>
              </select>
            </div>

            {/* Live Response Stream Window */}
            <div className="bg-[#040d0f]/85 border border-[#78ffe2]/20 rounded-lg p-2.5 max-h-48 overflow-y-auto space-y-1.5 text-xs">
              {errorNote ? (
                <div className="text-rose-300 font-mono text-[11px] flex items-start gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-400" />
                  <span>{errorNote}</span>
                </div>
              ) : isStreaming || streamingText ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-[#78ffe2] flex items-center justify-between">
                    <span>GEMINI INTERACTIONS STREAM ({selectedModel})</span>
                    {isStreaming && <span className="animate-pulse">STREAMING…</span>}
                  </div>
                  <p className="text-[#ecfdf8]/90 leading-relaxed whitespace-pre-wrap">
                    {streamingText}
                  </p>
                </div>
              ) : lastAssistantTurn ? (
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-[#78ffe2]/70 flex items-center justify-between">
                    <span>
                      {lastAssistantTurn.routedProvider}:{lastAssistantTurn.routedModel}
                    </span>
                    <span>Audit: {lastAssistantTurn.auditHash.slice(0, 10)}…</span>
                  </div>
                  <p className="text-[#ecfdf8]/85 leading-relaxed">
                    {lastAssistantTurn.content}
                  </p>
                </div>
              ) : (
                <p className="text-[#ecfdf8]/55 font-mono text-[11px]">
                  Ready for Gemini Interactions API or local P0 command…
                </p>
              )}
            </div>
          </div>
        )}

        {/* Full Mode: Wayland Layer-Shell & Input-Region Telemetry */}
        {overlay.mode === 'full' && (
          <div className="bg-[#040d0f]/90 border border-[#78ffe2]/20 rounded-lg p-2.5 space-y-1.5 text-[11px] font-mono">
            <div className="text-[#78ffe2] font-semibold flex items-center justify-between">
              <span>WAYLAND LAYER-SHELL SURFACE</span>
              <span>{overlay.waylandLayerNamespace}</span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[#ecfdf8]/75">
              <span>Layer: ZWLR_LAYER_OVERLAY</span>
              <span>Input Mask: {overlay.waylandInputRegionMode}</span>
              <span>Toggle: {overlay.hotkeys.toggleOverlay}</span>
              <span>Click-Thru: {overlay.hotkeys.toggleClickThrough}</span>
            </div>
            {onOpenMainWindowTab && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenMainWindowTab('omniswarm')}
                  className="px-2 py-1 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] cursor-pointer"
                >
                  120-Agent Swarm
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMainWindowTab('mirofish')}
                  className="px-2 py-1 rounded bg-sky-500/20 border border-sky-500/40 text-sky-300 text-[10px] cursor-pointer"
                >
                  MiroFish & OASIS Sim
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMainWindowTab('learning')}
                  className="px-2 py-1 rounded bg-[#78ffe2]/15 border border-[#78ffe2]/30 text-[#78ffe2] text-[10px] cursor-pointer"
                >
                  Learning Center
                </button>
                <button
                  type="button"
                  onClick={() => onOpenMainWindowTab('governance')}
                  className="px-2 py-1 rounded bg-[#78ffe2]/15 border border-[#78ffe2]/30 text-[#78ffe2] text-[10px] cursor-pointer"
                >
                  L5 Audit & Doctor
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quick Command Input Bar */}
        <form onSubmit={handlePromptSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            data-testid="overlay-prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Ask ${jarvis.name} via Gemini Interactions API…`}
            className="flex-1 bg-[#040d0f]/90 border border-[#78ffe2]/30 rounded-lg px-2.5 py-1.5 text-xs text-[#ecfdf8] placeholder:text-[#ecfdf8]/40 focus:outline-none focus:border-[#78ffe2]"
          />
          <button
            type="submit"
            data-testid="overlay-prompt-submit"
            disabled={isStreaming}
            className="px-2.5 py-1.5 rounded-lg bg-[#78ffe2] text-[#051214] font-semibold text-xs flex items-center gap-1 hover:bg-[#78ffe2]/90 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </aside>
  );
};
