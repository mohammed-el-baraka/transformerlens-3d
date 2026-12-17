import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Dices,
  Pause,
  Play,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  GENERATION_PROMPTS,
  type ComputedCandidate,
  type GenerationPrompt,
} from '../data/generationEngine';
import type { ThemeMode } from '../theme';
import { formatTemplate, type TranslationBundle } from '../i18n';
import { TermTooltip } from './GlossaryTooltip';

export interface GeneratedTokenEntry {
  token: string;
  probWhenChosen: number;
  vibe: ComputedCandidate['vibe'];
}

interface GenerateHudProps {
  prompt: GenerationPrompt;
  generatedTokens: GeneratedTokenEntry[];
  candidates: ComputedCandidate[];
  nucleusCount: number;
  entropyBits: number;
  temperature: number;
  topP: number;
  isRolling: boolean;
  autoGenerate: boolean;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onSelectPrompt: (prompt: GenerationPrompt) => void;
  onChangeTemperature: (t: number) => void;
  onChangeTopP: (p: number) => void;
  onRollNext: () => void;
  onToggleAuto: () => void;
  onUndo: () => void;
  onReset: () => void;
}

type PromptKey = 'robot' | 'wizard' | 'trophy' | 'mars';

function getPromptTitle(t: TranslationBundle, p: GenerationPrompt): string {
  if (p.id === 'robot' || p.id === 'wizard' || p.id === 'trophy' || p.id === 'mars') {
    return t.generate.prompts[p.id as PromptKey];
  }
  return p.title;
}

export function GenerateHud({
  prompt,
  generatedTokens,
  candidates,
  nucleusCount,
  entropyBits,
  temperature,
  topP,
  isRolling,
  autoGenerate,
  eli12,
  theme,
  t,
  onSelectPrompt,
  onChangeTemperature,
  onChangeTopP,
  onRollNext,
  onToggleAuto,
  onUndo,
  onReset,
}: GenerateHudProps) {
  const isLight = theme === 'light';
  const [promptMenuOpen, setPromptMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!promptMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setPromptMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [promptMenuOpen]);

  const topCandidate = candidates[0];
  const takeaway =
    temperature <= 0.35
      ? eli12
        ? formatTemplate(t.generate.takeawayColdEli12, {
            temp: temperature.toFixed(2),
            token: topCandidate.token,
            pct: Math.round(topCandidate.rawProb * 100),
          })
        : formatTemplate(t.generate.takeawayColdStandard, {
            temp: temperature.toFixed(2),
            token: topCandidate.token,
            pct: (topCandidate.rawProb * 100).toFixed(1),
          })
      : temperature >= 1.45
        ? eli12
          ? formatTemplate(t.generate.takeawayHotEli12, {
              temp: temperature.toFixed(2),
            })
          : formatTemplate(t.generate.takeawayHotStandard, {
              temp: temperature.toFixed(2),
              entropy: entropyBits,
            })
        : nucleusCount < candidates.length
          ? eli12
            ? formatTemplate(t.generate.takeawayCutoffEli12, {
                pct: Math.round(topP * 100),
                kept: nucleusCount,
                blocked: candidates.length - nucleusCount,
              })
            : formatTemplate(t.generate.takeawayCutoffStandard, {
                topP: topP.toFixed(2),
                kept: nucleusCount,
                total: candidates.length,
              })
          : eli12
            ? t.generate.takeawayDefaultEli12
            : t.generate.takeawayDefaultStandard;

  return (
    <>
      {/* Slim Centered Growing Sentence Bar */}
      <motion.div
        data-tour="gen-sentence"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto fixed top-[92px] md:top-[64px] right-3 left-3 z-20 mx-auto max-w-3xl rounded-2xl px-4 py-2.5 lens-surface"
      >
        <div className="flex items-start justify-between gap-3">
          <div
            dir="ltr"
            className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs sm:text-sm leading-relaxed"
          >
            {prompt.starterTokens.map((tok, i) => (
              <span
                key={`starter-${i}`}
                className="font-medium text-[var(--text-secondary)]"
              >
                {tok}
              </span>
            ))}

            {generatedTokens.map((entry, idx) => (
              <motion.span
                key={`gen-${idx}-${entry.token}`}
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`inline-flex items-baseline gap-1 rounded-md border px-1.5 py-0.5 font-mono text-xs font-semibold ${
                  isLight
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-emerald-400/45 bg-emerald-500/18 text-emerald-100'
                }`}
              >
                <span>{entry.token}</span>
                <span
                  className={`text-[9px] font-normal ${
                    isLight ? 'text-emerald-700' : 'text-emerald-300/80'
                  }`}
                >
                  {Math.round(entry.probWhenChosen * 100)}%
                </span>
              </motion.span>
            ))}

            <span
              className={`inline-flex rounded-md border border-dashed px-1.5 py-0.5 font-mono text-xs font-semibold animate-pulse ${
                isLight
                  ? 'border-sky-400 bg-sky-50 text-sky-700'
                  : 'border-cyan-400/60 bg-cyan-500/12 text-cyan-300'
              }`}
            >
              {isRolling ? '…' : '?'}
            </span>
          </div>

          {/* Prompt Dropdown + Undo + Reset */}
          <div ref={menuRef} className="relative flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setPromptMenuOpen((v) => !v)}
              className="flex items-center gap-1 rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              <span className="hidden sm:inline max-w-[120px] truncate">
                {getPromptTitle(t, prompt)}
              </span>
              <span className="sm:hidden">{t.generate.promptShort}</span>
              <ChevronDown className="h-3 w-3 text-[var(--text-muted)]" />
            </button>

            <button
              type="button"
              onClick={onUndo}
              disabled={generatedTokens.length === 0 || isRolling}
              title={t.generate.undo}
              aria-label={t.generate.undo}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={generatedTokens.length === 0}
              title={t.generate.reset}
              aria-label={t.generate.reset}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <AnimatePresence>
              {promptMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute top-full end-0 mt-2 w-56 rounded-xl p-1.5 lens-surface-strong"
                >
                  {GENERATION_PROMPTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectPrompt(p);
                        setPromptMenuOpen(false);
                      }}
                      className={`w-full rounded-lg px-2.5 py-2 text-start text-xs font-medium transition-colors cursor-pointer ${
                        p.id === prompt.id
                          ? isLight
                            ? 'bg-sky-50 text-sky-900'
                            : 'bg-cyan-500/18 text-cyan-200'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {getPromptTitle(t, p)}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Single Calm Centered Bottom Dock */}
      <motion.section
        data-tour="gen-dock"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="pointer-events-auto fixed right-3 bottom-4 left-3 z-20 mx-auto max-w-3xl rounded-2xl px-4 py-3.5 lens-surface"
      >
        {/* Row 1: Takeaway + Entropy */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--text-primary)]">
            {takeaway}
          </p>
          <span
            dir="ltr"
            className="hidden sm:inline shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)] lens-subpanel"
            title={t.generate.entropyTitle}
          >
            H={entropyBits}b
          </span>
        </div>

        {/* Row 2: Sliders + Roll & Auto Buttons */}
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-3 md:grid-cols-[1fr_auto] md:items-center">
          <div
            data-tour="gen-sliders"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {/* Temperature */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <TermTooltip
                  term="temperature"
                  eli12={eli12}
                  theme={theme}
                  t={t}
                  label={t.generate.temperature}
                />
                <span className="font-mono font-semibold text-[var(--accent-amber)]" dir="ltr">
                  {temperature.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                min={0.1}
                max={2.0}
                step={0.05}
                value={temperature}
                onChange={(e) => onChangeTemperature(parseFloat(e.target.value))}
                aria-label={t.generate.temperature}
                className="lens-slider amber"
              />
            </div>

            {/* Top-p */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <TermTooltip
                  term="top-p"
                  eli12={eli12}
                  theme={theme}
                  t={t}
                  label={t.generate.topP}
                />
                <span className="font-mono font-semibold text-[var(--accent-violet)]" dir="ltr">
                  {topP.toFixed(2)}{' '}
                  <span className="font-normal text-[var(--text-muted)]">
                    ({nucleusCount}/{candidates.length})
                  </span>
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                min={0.1}
                max={1.0}
                step={0.05}
                value={topP}
                onChange={(e) => onChangeTopP(parseFloat(e.target.value))}
                aria-label={t.generate.topP}
                className="lens-slider violet"
              />
            </div>
          </div>

          {/* Roll + Auto */}
          <div data-tour="gen-actions" className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRollNext}
              disabled={isRolling}
              className={`flex flex-1 md:flex-none items-center justify-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-semibold transition-all active:scale-[0.98] disabled:opacity-65 cursor-pointer ${
                isLight
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                  : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.3)]'
              }`}
            >
              <Dices className={`h-3.5 w-3.5 ${isRolling ? 'animate-spin' : ''}`} />
              {isRolling ? t.generate.rolling : t.generate.rollNext}
            </button>

            <button
              type="button"
              onClick={onToggleAuto}
              className={`flex items-center gap-1 rounded-full border px-3 py-2 font-display text-xs font-medium transition-colors cursor-pointer ${
                autoGenerate
                  ? isLight
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-amber-400/55 bg-amber-500/20 text-amber-200'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {autoGenerate ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" />
                  {t.generate.stop}
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {t.generate.auto}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.section>
    </>
  );
}
