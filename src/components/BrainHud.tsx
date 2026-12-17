import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Network,
  Orbit,
  Send,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  ATTENTION_HEADS,
  BRAIN_PRESETS,
  SEMANTIC_CLUSTERS,
  VECTOR_DIMENSION_LABELS,
  getAttentionWeightsForToken,
  type AttentionHeadId,
  type BrainPreset,
  type SentenceAnalysis,
} from '../data/transformerEngine';
import type { BrainStep } from '../scenes/SceneEnvironment';
import { TermTooltip } from './GlossaryTooltip';

interface BrainHudProps {
  analysis: SentenceAnalysis;
  activePresetId: string | null;
  step: BrainStep;
  selectedIndex: number;
  activeHead: AttentionHeadId;
  qkvMode: boolean;
  showPosWaves: boolean;
  eli12: boolean;
  onSelectStep: (step: BrainStep) => void;
  onSelectPreset: (preset: BrainPreset) => void;
  onSubmitCustomSentence: (sentence: string) => void;
  onSelectToken: (idx: number) => void;
  onSelectHead: (head: AttentionHeadId) => void;
  onToggleQkv: () => void;
  onTogglePosWaves: () => void;
}

const STEPS: Array<{
  id: BrainStep;
  tag: string;
  label: string;
  icon: typeof Layers;
}> = [
  { id: 'tokenize', tag: 'Step A', label: 'Tokenize & Order', icon: Layers },
  { id: 'embed', tag: 'Step B', label: '3D Embeddings', icon: Orbit },
  { id: 'attention', tag: 'Step C', label: 'Self-Attention', icon: Network },
];

export function BrainHud({
  analysis,
  activePresetId,
  step,
  selectedIndex,
  activeHead,
  qkvMode,
  showPosWaves,
  eli12,
  onSelectStep,
  onSelectPreset,
  onSubmitCustomSentence,
  onSelectToken,
  onSelectHead,
  onToggleQkv,
  onTogglePosWaves,
}: BrainHudProps) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [customInput, setCustomInput] = useState('');

  const safeIdx = Math.max(0, Math.min(selectedIndex, analysis.tokens.length - 1));
  const selectedToken = analysis.tokens[safeIdx];
  const clusterMeta = SEMANTIC_CLUSTERS[selectedToken.cluster];

  const attentionWeights = getAttentionWeightsForToken(analysis, safeIdx, activeHead);
  const topAttended = attentionWeights
    .map((weight, idx) => ({ token: analysis.tokens[idx], weight }))
    .filter((item) => item.token.index !== safeIdx)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    onSubmitCustomSentence(customInput.trim());
    setCustomInput('');
  };

  // Dynamic takeaway banner text per sub-step
  const stepTakeaway =
    step === 'tokenize'
      ? eli12
        ? `Every word snaps into numbered LEGO bricks, wrapped in a unique wavy ring so the AI knows "${selectedToken.text}" sits at slot #${selectedToken.index + 1}.`
        : `Token "${selectedToken.text}" maps to ID #${selectedToken.tokenId} and receives a unique sinusoidal positional wave at index ${selectedToken.index} so parallel processing preserves word order.`
      : step === 'embed'
        ? eli12
          ? `"${selectedToken.text}" lives in the "${clusterMeta.eli12Label}" neighborhood! Drag to spin the 3D map and tap other words to check their GPS numbers.`
          : `"${selectedToken.text}" maps to (${selectedToken.embedding3D.join(', ')}) inside ${clusterMeta.label} space—semantically similar words naturally cluster together.`
        : qkvMode
          ? eli12
            ? `Query "${selectedToken.text}" asks: ${selectedToken.queryIntentEli12} Matching name-tags (Gold Keys) send glowing green answers (Values) straight back!`
            : `Q/K/V Flow: "${selectedToken.text}" broadcasts its Query, matches against Keys via dot-product, and blends emerald Value vectors weighted by softmax.`
          : eli12
            ? analysis.insightEli12
            : analysis.insightStandard;

  return (
    <>
      {/* Sub-Step Pill Bar (Top Center, below main nav) */}
      <div className="pointer-events-none fixed top-[106px] md:top-[76px] right-3 left-3 z-20 flex justify-center">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl p-1 glass-pill">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectStep(s.id)}
                className={`relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="brain-substep-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-violet-500/22 border border-violet-400/45 shadow-[0_0_16px_rgba(167,139,250,0.2)]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 text-violet-300" />
                <span className="relative z-10 hidden sm:inline font-mono text-[10px] text-violet-300">
                  {s.tag}
                </span>
                <span className="relative z-10 font-display">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Left Controls & Inspector Panel */}
      <motion.section
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-auto fixed top-[154px] md:top-[126px] left-3 sm:left-5 z-20 flex max-h-[calc(100vh-270px)] md:max-h-[calc(100vh-245px)] w-[calc(100vw-1.5rem)] max-w-[342px] flex-col rounded-2xl glass-panel overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-slate-800/75 px-4 py-3 shrink-0">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-violet-400">
              Module 02 · Inside the Brain
            </span>
            <h1 className="font-display text-sm font-bold text-white">
              {step === 'tokenize' && (
                <>
                  <TermTooltip term="token" eli12={eli12} label="Tokens" /> &{' '}
                  <TermTooltip
                    term="positional-encoding"
                    eli12={eli12}
                    label="Positional Waves"
                  />
                </>
              )}
              {step === 'embed' && (
                <>
                  3D <TermTooltip term="embedding" eli12={eli12} label="Embedding" /> Space
                </>
              )}
              {step === 'attention' && (
                <>
                  Live{' '}
                  <TermTooltip term="attention" eli12={eli12} label="Self-Attention" />{' '}
                  Beams
                </>
              )}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800/80 hover:text-white cursor-pointer"
            aria-label={collapsed ? 'Expand inspector' : 'Collapse inspector'}
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
        </div>

        {!collapsed && (
          <div className="lens-scroll flex-1 space-y-3.5 overflow-y-auto p-4">
            {/* Preset Sentences */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Preset Sentences
                </span>
                <span className="font-mono text-[9px] text-slate-500">
                  {analysis.tokens.length} tokens
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {BRAIN_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset)}
                      className={`rounded-xl border px-2.5 py-1.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                          : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-display text-[11px] font-semibold truncate">
                        {preset.title}
                      </div>
                      <div className="font-mono text-[9px] text-cyan-300/75">
                        {preset.tag}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Custom Sentence Input */}
              <form onSubmit={handleSubmit} className="mt-2 flex gap-1.5">
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  maxLength={96}
                  placeholder="Or type your own short sentence..."
                  className="flex-1 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
                />
                <button
                  type="submit"
                  title="Analyze custom sentence"
                  className="flex items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/18 px-2.5 text-cyan-200 transition-colors hover:bg-cyan-500/30 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            {/* STEP A INSPECTOR: Positional Encoding Wave Fingerprint */}
            {step === 'tokenize' && (
              <div className="space-y-2.5 rounded-xl border border-violet-500/25 bg-violet-950/15 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Waves className="h-3.5 w-3.5 text-violet-300" />
                    <span className="font-display text-xs font-semibold text-white">
                      "{selectedToken.text}" · Pos #{selectedToken.index}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onTogglePosWaves}
                    className={`rounded-lg border px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                      showPosWaves
                        ? 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    Waves: {showPosWaves ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                  <div className="rounded-lg bg-slate-950/70 px-2.5 py-1.5 border border-slate-800/80">
                    <span className="text-slate-500">Vocab ID</span>
                    <div className="text-cyan-300 font-semibold">
                      #{selectedToken.tokenId}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 px-2.5 py-1.5 border border-slate-800/80">
                    <span className="text-slate-500">Type</span>
                    <div className="text-violet-200 font-semibold">
                      {selectedToken.isSubword ? 'Subword piece' : 'Whole token'}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between font-mono text-[9px] text-slate-400">
                    <span>Sinusoidal Order Signature</span>
                    <span>PE(pos={selectedToken.index})</span>
                  </div>
                  <div className="flex h-10 items-center gap-1 rounded-lg bg-slate-950/75 px-2 py-1 border border-slate-800/70">
                    {selectedToken.positionalEncoding.map((v, i) => {
                      const heightPct = Math.max(12, Math.abs(v) * 100);
                      return (
                        <div
                          key={i}
                          className="flex flex-1 flex-col items-center justify-center h-full"
                          title={`dim ${i}: ${v}`}
                        >
                          <div
                            className="w-full rounded-sm transition-all duration-300"
                            style={{
                              height: `${heightPct}%`,
                              backgroundColor: v >= 0 ? '#a78bfa' : '#22d3ee',
                              opacity: 0.45 + Math.abs(v) * 0.55,
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP B INSPECTOR: 8D Embedding Vector Bars */}
            {step === 'embed' && (
              <div className="space-y-2.5 rounded-xl border border-emerald-500/25 bg-emerald-950/12 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-white">
                    "{selectedToken.text}" Vector
                  </span>
                  <span
                    className="rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold"
                    style={{
                      borderColor: `${clusterMeta.color}55`,
                      color: clusterMeta.color,
                      backgroundColor: `${clusterMeta.color}18`,
                    }}
                  >
                    {eli12 ? clusterMeta.eli12Label : clusterMeta.label}
                  </span>
                </div>

                <div className="font-mono text-[10px] text-slate-400">
                  3D Coords:{' '}
                  <span className="text-cyan-300">
                    [{selectedToken.embedding3D.map((n) => n.toFixed(1)).join(', ')}]
                  </span>
                </div>

                <div className="space-y-1.5">
                  {selectedToken.vector8D.map((val, dIdx) => {
                    const pct = Math.min(100, Math.abs(val) * 100);
                    return (
                      <div key={dIdx} className="grid grid-cols-[64px_1fr_36px] items-center gap-2">
                        <span className="font-mono text-[9.5px] text-slate-400 truncate">
                          {VECTOR_DIMENSION_LABELS[dIdx]}
                        </span>
                        <div className="relative h-2 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: val >= 0 ? clusterMeta.color : '#64748b',
                            }}
                          />
                        </div>
                        <span className="text-right font-mono text-[9.5px] text-slate-300">
                          {val >= 0 ? `+${val.toFixed(2)}` : val.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP C INSPECTOR: Multi-Head Selector + Q/K/V Toggle */}
            {step === 'attention' && (
              <div className="space-y-3">
                {/* Attention Head Selector */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      <TermTooltip
                        term="attention-head"
                        eli12={eli12}
                        label="Attention Head"
                      />
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['grammar', 'pronoun', 'proximity', 'all'] as AttentionHeadId[]).map(
                      (hId) => {
                        const meta = ATTENTION_HEADS[hId];
                        const active = activeHead === hId;
                        return (
                          <button
                            key={hId}
                            type="button"
                            onClick={() => onSelectHead(hId)}
                            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                              active
                                ? 'bg-slate-800/90 text-white'
                                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                            }`}
                            style={{
                              borderColor: active ? `${meta.color}88` : undefined,
                            }}
                          >
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{
                                backgroundColor: meta.color,
                                boxShadow: active ? `0 0 8px ${meta.color}` : 'none',
                              }}
                            />
                            <span className="font-display text-[11px] font-semibold truncate">
                              {meta.shortName}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                  <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
                    {eli12
                      ? ATTENTION_HEADS[activeHead].eli12Description
                      : ATTENTION_HEADS[activeHead].description}
                  </p>
                </div>

                {/* Q / K / V Explainer Spotlight Toggle */}
                <button
                  type="button"
                  onClick={onToggleQkv}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 transition-all cursor-pointer ${
                    qkvMode
                      ? 'border-amber-400/60 bg-gradient-to-r from-cyan-500/18 via-amber-500/16 to-emerald-500/18 text-white shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                      : 'border-slate-700/80 bg-slate-900/65 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Eye
                      className={`h-4 w-4 ${qkvMode ? 'text-amber-300' : 'text-slate-400'}`}
                    />
                    <div className="text-left">
                      <div className="font-display text-xs font-semibold">
                        <TermTooltip
                          term="qkv"
                          eli12={eli12}
                          label="Q / K / V Spotlight Mode"
                        />
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {eli12
                          ? 'Watch Question → Name Tag → Value flow'
                          : 'Highlight Query, Keys & streaming Values'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      qkvMode
                        ? 'bg-amber-400/25 text-amber-200'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {qkvMode ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* Live Attention Breakdown for Selected Token */}
                <div className="rounded-xl border border-slate-800/85 bg-slate-950/60 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-slate-400">
                      Focus Query:{' '}
                      <strong className="text-cyan-300">"{selectedToken.text}"</strong>
                    </span>
                    <span className="font-mono text-[9px] text-slate-500">
                      Top Links
                    </span>
                  </div>

                  {qkvMode && (
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-cyan-300">
                        Q: Ask
                      </span>
                      <span className="text-slate-600">→</span>
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
                        K: Match
                      </span>
                      <span className="text-slate-600">→</span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300">
                        V: Mix Back
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {topAttended.map((item) => (
                      <button
                        key={item.token.index}
                        type="button"
                        onClick={() => onSelectToken(item.token.index)}
                        className="group flex w-full items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-slate-800/60 cursor-pointer"
                      >
                        <span className="w-16 truncate text-left font-mono text-[11px] font-medium text-slate-200 group-hover:text-cyan-200">
                          {item.token.text}
                        </span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.round(item.weight * 100)}%`,
                              backgroundColor: qkvMode
                                ? '#34d399'
                                : ATTENTION_HEADS[activeHead].color,
                            }}
                          />
                        </div>
                        <span className="w-9 text-right font-mono text-[10px] font-semibold text-slate-300">
                          {Math.round(item.weight * 100)}%
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.section>

      {/* Bottom Interactive Token Picker + Takeaway Banner */}
      <div className="pointer-events-none fixed right-3 bottom-3 left-3 z-20 mx-auto flex max-w-3xl flex-col items-center gap-2">
        {/* Clickable Token Chip Strip */}
        <div className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl px-2.5 py-1.5 glass-pill lens-scroll">
          <span className="mr-1 shrink-0 font-mono text-[9px] uppercase tracking-wider text-slate-500">
            Select Word:
          </span>
          {analysis.tokens.map((tok, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={`${analysis.id}-chip-${idx}`}
                type="button"
                onClick={() => onSelectToken(idx)}
                className={`shrink-0 rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                    : 'text-slate-300 border border-transparent hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                {tok.text}
              </button>
            );
          })}
        </div>

        {/* Takeaway Banner */}
        <motion.div
          key={`${step}-${selectedToken.index}-${qkvMode}-${eli12}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-auto w-full rounded-2xl px-4 py-2.5 glass-panel"
        >
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-500/20 border border-violet-400/35 text-violet-300">
              <Sparkles className="h-3 w-3" />
            </div>
            <p className="text-xs leading-relaxed text-slate-200">{stepTakeaway}</p>
          </div>
        </motion.div>
      </div>
    </>
  );
}
