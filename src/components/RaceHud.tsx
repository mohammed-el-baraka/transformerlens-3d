import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  RNN_SCENARIOS,
  computeRnnMemoryRetention,
  type RnnRaceScenario,
} from '../data/rnnPresets';
import type { RnnViewMode } from '../scenes/SceneEnvironment';
import type { ThemeMode } from '../theme';
import type { TranslationBundle } from '../i18n';
import { TermTooltip } from './GlossaryTooltip';

interface RaceHudProps {
  scenario: RnnRaceScenario;
  onSelectScenario: (id: string) => void;
  mode: RnnViewMode;
  onChangeMode: (mode: RnnViewMode) => void;
  rnnProgress: number;
  isPlaying: boolean;
  hasStarted: boolean;
  speed: number;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onTogglePlay: () => void;
  onReset: () => void;
  onScrub: (val: number) => void;
  onChangeSpeed: (spd: number) => void;
}

export function RaceHud({
  scenario,
  onSelectScenario,
  mode,
  onChangeMode,
  rnnProgress,
  isPlaying,
  hasStarted,
  speed,
  eli12,
  theme,
  t,
  onTogglePlay,
  onReset,
  onScrub,
  onChangeSpeed,
}: RaceHudProps) {
  const isLight = theme === 'light';
  const maxStep = scenario.words.length - 1;
  const currentStep = Math.min(Math.floor(rnnProgress) + 1, scenario.words.length);
  const isFinished = hasStarted && rnnProgress >= maxStep - 0.02;
  const retention = computeRnnMemoryRetention(scenario, rnnProgress);
  const retentionPct =
    !hasStarted || rnnProgress < scenario.sourceIndex
      ? null
      : Math.round(retention * 100);

  const scenarioKey: 'trophy' | 'mars' = scenario.id === 'mars' ? 'mars' : 'trophy';
  const takeaways = eli12
    ? t.race.takeaways[scenarioKey].eli12
    : t.race.takeaways[scenarioKey].standard;
  const currentTakeaway = !hasStarted
    ? takeaways.idle
    : isFinished || rnnProgress >= scenario.targetIndex
      ? takeaways.complete
      : takeaways.midway;

  const activePill = isLight
    ? 'bg-slate-900 text-white'
    : 'bg-slate-100 text-slate-950';
  const inactivePill =
    'text-[var(--text-secondary)] hover:text-[var(--text-primary)]';

  return (
    <>
      {/* Slim Top Context Strip: Scenario & View Mode */}
      <div className="pointer-events-none fixed top-[92px] md:top-[64px] right-3 left-3 z-20 flex justify-center">
        <div
          data-tour="race-mode"
          className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full px-2 py-1 lens-surface"
        >
          <div className="flex items-center gap-0.5">
            {RNN_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onSelectScenario(sc.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  sc.id === scenario.id ? activePill : inactivePill
                }`}
              >
                {sc.id === 'trophy' ? t.race.trophyTitle : t.race.marsTitle}
              </button>
            ))}
          </div>

          <span className="h-3.5 w-px bg-[var(--border-strong)]" />

          <div className="flex items-center gap-0.5">
            {(
              [
                { id: 'side-by-side', label: t.race.sideBySide },
                { id: 'rnn', label: t.race.rnn },
                { id: 'transformer', label: t.race.transformer },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeMode(item.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  mode === item.id
                    ? isLight
                      ? 'bg-sky-100 text-sky-900'
                      : 'bg-cyan-500/20 text-cyan-200'
                    : inactivePill
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Single Calm Centered Bottom Dock */}
      <motion.section
        data-tour="race-dock"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="pointer-events-auto fixed right-3 bottom-4 left-3 z-20 mx-auto max-w-3xl rounded-2xl px-4 py-3.5 lens-surface"
      >
        {/* Row 1: Takeaway + Compact Memory Readout */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--text-primary)]">
            {currentTakeaway}
          </p>

          <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
            <span
              className={`rounded-full border px-2.5 py-0.5 ${
                isLight
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-rose-500/30 bg-rose-500/12 text-rose-300'
              }`}
            >
              <TermTooltip term="rnn" eli12={eli12} theme={theme} t={t} label={t.race.rnn} />{' '}
              {retentionPct === null ? '—' : `${retentionPct}%`}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 ${
                isLight
                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                  : 'border-cyan-400/35 bg-cyan-500/12 text-cyan-300'
              }`}
            >
              <TermTooltip
                term="attention"
                eli12={eli12}
                theme={theme}
                t={t}
                label={t.race.attnShort}
              />{' '}
              {hasStarted ? '96%' : '—'}
            </span>
          </div>
        </div>

        {/* Row 2: Simple Playback + Scrubber + Speed */}
        <div className="mt-3 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 font-display text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
              isLight
                ? 'bg-sky-600 text-white hover:bg-sky-700 shadow-sm'
                : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.3)]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" />
                {t.race.pause}
              </>
            ) : isFinished ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                {t.race.replay}
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                {hasStarted ? t.race.resume : t.race.playRace}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReset}
            title={t.race.reset}
            aria-label={t.race.reset}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="flex flex-1 min-w-[140px] items-center gap-2.5" dir="ltr">
            <input
              type="range"
              min={0}
              max={maxStep}
              step={0.05}
              value={rnnProgress}
              onChange={(e) => onScrub(parseFloat(e.target.value))}
              aria-label="Scrub RNN step"
              className="lens-slider"
            />
            <span className="w-11 shrink-0 text-right font-mono text-[10px] text-[var(--text-muted)]">
              {hasStarted ? `${currentStep}/${scenario.words.length}` : `0/${scenario.words.length}`}
            </span>
          </div>

          <div className="flex items-center gap-0.5 rounded-full p-0.5 lens-subpanel" dir="ltr">
            {[0.5, 1, 2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={`rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                  speed === s
                    ? isLight
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'bg-slate-700 text-white font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </motion.section>
    </>
  );
}
