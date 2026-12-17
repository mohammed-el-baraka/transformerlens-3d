import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  ChevronDown,
  Eye,
  Send,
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
import type { ThemeMode } from '../theme';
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
  theme: ThemeMode;
  onSelectStep: (step: BrainStep) => void;
  onSelectPreset: (preset: BrainPreset) => void;
  onSubmitCustomSentence: (sentence: string) => void;
  onSelectToken: (idx: number) => void;
  onSelectHead: (head: AttentionHeadId) => void;
  onToggleQkv: () => void;
  onTogglePosWaves: () => void;
}

const STEPS: Array<{ id: BrainStep; label: string }> = [
  { id: 'tokenize', label: 'A. Tokenize' },
  { id: 'embed', label: 'B. 3D Space' },
  { id: 'attention', label: 'C. Attention' },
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
  theme,
  onSelectStep,
  onSelectPreset,
  onSubmitCustomSentence,
  onSelectToken,
  onSelectHead,
  onToggleQkv,
  onTogglePosWaves,
}: BrainHudProps) {
  const isLight = theme === 'light';
  const [sentenceMenuOpen, setSentenceMenuOpen] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sentenceMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSentenceMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [sentenceMenuOpen]);

  // Auto-open the compact vector strip when entering 3D Embedding Space
  const isInspectorVisible = showInspector || step === 'embed';

  const safeIdx = Math.max(0, Math.min(selectedIndex, analysis.tokens.length - 1));
  const selectedToken = analysis.tokens[safeIdx];
  const clusterMeta = SEMANTIC_CLUSTERS[selectedToken.cluster];

  const attentionWeights = getAttentionWeightsForToken(analysis, safeIdx, activeHead);
  const topAttended = attentionWeights
    .map((weight, idx) => ({ token: analysis.tokens[idx], weight }))
    .filter((item) => item.token.index !== safeIdx)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);

  const activePreset = BRAIN_PRESETS.find((p) => p.id === activePresetId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    onSubmitCustomSentence(customInput.trim());
    setCustomInput('');
    setSentenceMenuOpen(false);
  };

  const stepTakeaway =
    step === 'tokenize'
      ? eli12
        ? `Each word splits into a numbered LEGO brick with a unique wavy ring so slot #${selectedToken.index + 1} ("${selectedToken.text}") keeps its order.`
        : `"${selectedToken.text}" maps to ID #${selectedToken.tokenId} with a unique sinusoidal wave at position ${selectedToken.index} so parallel attention preserves order.`
      : step === 'embed'
        ? eli12
          ? `"${selectedToken.text}" lives in the ${clusterMeta.eli12Label} neighborhood. Drag to orbit or tap another word to inspect its vector.`
          : `"${selectedToken.text}" sits at [${selectedToken.embedding3D.map((v) => v.toFixed(1)).join(', ')}] in ${clusterMeta.label} space alongside related concepts.`
        : qkvMode
          ? eli12
            ? `Query "${selectedToken.text}" asks: ${selectedToken.queryIntentEli12} Matching gold Keys send green Values straight back!`
            : `Q/K/V Spotlight: "${selectedToken.text}" sends a cyan Query, scores every gold Key, and blends streaming emerald Values.`
          : eli12
            ? analysis.insightEli12
            : analysis.insightStandard;

  return (
    <>
      {/* Slim Centered Top Bar: Stepper + Clean Sentence Picker Popover */}
      <div className="pointer-events-none fixed top-[92px] md:top-[64px] right-3 left-3 z-20 flex justify-center">
        <div
          ref={menuRef}
          className="pointer-events-auto relative flex flex-wrap items-center justify-center gap-1.5 rounded-full px-2 py-1 lens-surface"
        >
          <div className="flex items-center gap-0.5">
            {STEPS.map((s) => {
              const active = step === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectStep(s.id)}
                  className={`relative rounded-full px-3 py-1 font-display text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? isLight
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <span className="h-3.5 w-px bg-[var(--border-strong)]" />

          {/* Clean Popover Trigger for Presets + Custom Sentence */}
          <button
            type="button"
            onClick={() => setSentenceMenuOpen((v) => !v)}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <span className="max-w-[140px] truncate">
              {activePreset ? activePreset.title : 'Custom Sentence'}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                sentenceMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Clean Dropdown Menu */}
          <AnimatePresence>
            {sentenceMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.14 }}
                className="absolute top-full right-0 mt-2 w-[310px] sm:w-[340px] rounded-2xl p-3 lens-surface-strong"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  {BRAIN_PRESETS.map((preset) => {
                    const active = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onSelectPreset(preset);
                          setSentenceMenuOpen(false);
                        }}
                        className={`rounded-xl border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          active
                            ? isLight
                              ? 'border-sky-300 bg-sky-50 text-sky-950'
                              : 'border-cyan-400/50 bg-cyan-500/15 text-white'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="font-display text-[11px] font-semibold truncate">
                          {preset.title}
                        </div>
                        <div className="font-mono text-[9px] text-[var(--accent-cyan)]">
                          {preset.tag}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="mt-2.5 flex gap-1.5">
                  <input
                    type="text"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    maxLength={96}
                    placeholder="Type your own short sentence..."
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Analyze custom sentence"
                    className={`flex items-center justify-center rounded-xl px-2.5 transition-colors cursor-pointer ${
                      isLight
                        ? 'bg-sky-600 text-white hover:bg-sky-700'
                        : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Single Calm Centered Bottom Dock */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="pointer-events-auto fixed right-3 bottom-4 left-3 z-20 mx-auto max-w-3xl rounded-2xl px-4 py-3 lens-surface"
      >
        {/* Expandable Compact Data Strip (Vector Bars / PE Wave / Top Weights) */}
        <AnimatePresence initial={false}>
          {isInspectorVisible && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mb-2.5 rounded-xl p-2.5 lens-subpanel">
                {step === 'tokenize' && (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        "{selectedToken.text}"
                      </span>
                      <span className="text-[var(--accent-cyan)]">
                        ID #{selectedToken.tokenId}
                      </span>
                      <span className="text-[var(--accent-violet)]">
                        pos {selectedToken.index}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        ({selectedToken.isSubword ? 'subword' : 'word'})
                      </span>
                    </div>
                    <div className="flex h-6 w-36 items-center gap-1">
                      {selectedToken.positionalEncoding.map((v, i) => (
                        <div
                          key={i}
                          className="flex h-full flex-1 items-center"
                          title={`PE[${i}] = ${v}`}
                        >
                          <div
                            className="w-full rounded-xs"
                            style={{
                              height: `${Math.max(18, Math.abs(v) * 100)}%`,
                              backgroundColor:
                                v >= 0
                                  ? isLight
                                    ? '#7c3aed'
                                    : '#a78bfa'
                                  : isLight
                                    ? '#0284c7'
                                    : '#22d3ee',
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {step === 'embed' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        "{selectedToken.text}"{' '}
                        <TermTooltip
                          term="embedding"
                          eli12={eli12}
                          theme={theme}
                          label="Vector"
                        />{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          [{selectedToken.embedding3D.map((n) => n.toFixed(1)).join(', ')}]
                        </span>
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 font-semibold"
                        style={{
                          backgroundColor: `${clusterMeta.color}20`,
                          color: isLight ? '#0f172a' : clusterMeta.color,
                        }}
                      >
                        {eli12 ? clusterMeta.eli12Label : clusterMeta.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1.5">
                      {selectedToken.vector8D.map((val, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-1.5">
                          <span className="w-12 truncate font-mono text-[9.5px] text-[var(--text-secondary)]">
                            {VECTOR_DIMENSION_LABELS[dIdx]}
                          </span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-500/20">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.abs(val) * 100)}%`,
                                backgroundColor: val >= 0 ? clusterMeta.color : '#64748b',
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {step === 'attention' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {topAttended.map((item) => (
                      <button
                        key={item.token.index}
                        type="button"
                        onClick={() => onSelectToken(item.token.index)}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-left transition-colors hover:bg-[var(--surface-hover)] cursor-pointer"
                      >
                        <span className="truncate font-mono text-[11px] font-medium text-[var(--text-primary)]">
                          {item.token.text}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[var(--accent-cyan)]">
                          {Math.round(item.weight * 100)}%
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Row 1: Crisp 1-Sentence Takeaway */}
        <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--text-primary)]">
          {stepTakeaway}
        </p>

        {/* Row 2: Clickable Word Chips */}
        <div className="lens-scroll mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
          {analysis.tokens.map((tok, idx) => {
            const active = idx === safeIdx;
            return (
              <button
                key={`${analysis.id}-tok-${idx}`}
                type="button"
                onClick={() => onSelectToken(idx)}
                className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? isLight
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tok.text}
              </button>
            );
          })}
        </div>

        {/* Row 3: Clean Single-Row Step Controls */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
          {step === 'tokenize' && (
            <>
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <TermTooltip
                  term="token"
                  eli12={eli12}
                  theme={theme}
                  label="Tokens"
                />
                <span>·</span>
                <TermTooltip
                  term="positional-encoding"
                  eli12={eli12}
                  theme={theme}
                  label="Positional Encoding"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onTogglePosWaves}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    showPosWaves
                      ? isLight
                        ? 'border-violet-300 bg-violet-50 text-violet-800'
                        : 'border-violet-400/50 bg-violet-500/20 text-violet-200'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Waves className="h-3.5 w-3.5" />
                  Waves: {showPosWaves ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInspector((v) => !v)}
                  className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    showInspector
                      ? isLight
                        ? 'border-slate-300 bg-slate-200/80 text-slate-900'
                        : 'border-slate-600 bg-slate-800 text-white'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Details
                </button>
              </div>
            </>
          )}

          {step === 'embed' && (
            <>
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>Drag to orbit 3D</span>
                <TermTooltip
                  term="embedding"
                  eli12={eli12}
                  theme={theme}
                  label="Embedding Space"
                />
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                Click any word above or in 3D to inspect its 8D vector
              </span>
            </>
          )}

          {step === 'attention' && (
            <>
              <div className="flex flex-wrap items-center gap-1">
                {(['grammar', 'pronoun', 'proximity', 'all'] as AttentionHeadId[]).map(
                  (hId) => {
                    const meta = ATTENTION_HEADS[hId];
                    const active = activeHead === hId;
                    const shortLabel =
                      hId === 'grammar'
                        ? 'Head 1: Grammar'
                        : hId === 'pronoun'
                          ? 'Head 2: Reference'
                          : hId === 'proximity'
                            ? 'Head 3: Proximity'
                            : 'All Heads';
                    return (
                      <button
                        key={hId}
                        type="button"
                        onClick={() => onSelectHead(hId)}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? isLight
                              ? 'border-slate-300 bg-white text-slate-900 shadow-xs'
                              : 'border-slate-500 bg-slate-800 text-white'
                            : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        <span>{shortLabel}</span>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleQkv}
                  title="Toggle Query / Key / Value spotlight beams"
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    qkvMode
                      ? isLight
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-amber-400/55 bg-amber-500/18 text-amber-200'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Q/K/V</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowInspector((v) => !v)}
                  className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    showInspector
                      ? isLight
                        ? 'border-slate-300 bg-slate-200/80 text-slate-900'
                        : 'border-slate-600 bg-slate-800 text-white'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  Top %
                </button>
              </div>
            </>
          )}
        </div>
      </motion.section>
    </>
  );
}
