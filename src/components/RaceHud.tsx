import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  RNN_SCENARIOS,
  computeRnnMemoryRetention,
  type RnnRaceScenario,
} from '../data/rnnPresets';
import type { RnnViewMode } from '../scenes/SceneEnvironment';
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
  onTogglePlay,
  onReset,
  onScrub,
  onChangeSpeed,
}: RaceHudProps) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const maxStep = scenario.words.length - 1;
  const currentStep = Math.min(Math.floor(rnnProgress) + 1, scenario.words.length);
  const isFinished = hasStarted && rnnProgress >= maxStep - 0.02;
  const retention = computeRnnMemoryRetention(scenario, rnnProgress);
  const retentionPct =
    !hasStarted || rnnProgress < scenario.sourceIndex
      ? null
      : Math.round(retention * 100);

  // Determine dynamic plain-English takeaway
  const takeaways = eli12 ? scenario.takeawayEli12 : scenario.takeawayStandard;
  const currentTakeaway = !hasStarted
    ? takeaways.idle
    : isFinished || rnnProgress >= scenario.targetIndex
      ? takeaways.complete
      : takeaways.midway;

  return (
    <>
      {/* Floating Control Card (Left) */}
      <motion.section
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-auto fixed top-24 left-3 z-20 w-[calc(100vw-1.5rem)] max-w-[330px] sm:top-22 sm:left-5 rounded-2xl glass-panel overflow-hidden"
      >
        {/* Header Row */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/75">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-400">
              Module 01 · The Bottleneck
            </span>
            <h1 className="font-display text-sm font-bold text-white">
              Why <TermTooltip term="rnn" eli12={eli12} label="RNNs" /> Failed vs.{' '}
              <TermTooltip term="attention" eli12={eli12} label="Attention" />
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800/80 hover:text-white cursor-pointer"
            aria-label={collapsed ? 'Expand controls' : 'Collapse controls'}
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
        </div>

        {!collapsed && (
          <div className="space-y-3.5 p-4">
            {/* Scenario Picker */}
            <div className="grid grid-cols-2 gap-1.5">
              {RNN_SCENARIOS.map((sc) => {
                const active = sc.id === scenario.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectScenario(sc.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-cyan-400/50 bg-cyan-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-display text-[11px] font-semibold leading-tight">
                      {sc.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[9px] text-slate-400 truncate">
                      {sc.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Track Focus Mode */}
            <div className="flex rounded-xl border border-slate-800 bg-slate-950/70 p-1">
              {(
                [
                  { id: 'side-by-side', label: 'Side-by-Side' },
                  { id: 'rnn', label: 'RNN Only' },
                  { id: 'transformer', label: 'Transformer' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeMode(item.id)}
                  className={`flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    mode === item.id
                      ? 'bg-slate-800 text-cyan-200 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Live Comparison Metrics */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-rose-500/25 bg-rose-950/20 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase text-rose-300">
                    RNN <TermTooltip term="hidden-state" eli12={eli12} label="Memory" />
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {hasStarted ? `${currentStep}/${scenario.words.length}` : '0/15'}
                  </span>
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-rose-200">
                  {retentionPct === null ? '—' : `${retentionPct}%`}
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{
                      width: `${retentionPct ?? 0}%`,
                      background: 'linear-gradient(90deg, #f59e0b, #fb7185)',
                    }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-cyan-400/30 bg-cyan-950/20 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase text-cyan-300">
                    Transformer
                  </span>
                  <span className="font-mono text-[10px] text-cyan-400">
                    {hasStarted ? 'Step 1/1' : 'Ready'}
                  </span>
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-200">
                  {hasStarted ? '96%' : '—'}
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: hasStarted ? '96%' : '0%',
                      background: 'linear-gradient(90deg, #06b6d4, #34d399)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Playback & Scrubber */}
            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-3.5 py-2.5 font-display text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.38)] transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" />
                      Pause Race
                    </>
                  ) : isFinished ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Replay Race
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {hasStarted ? 'Resume Race' : 'Play Live Race'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  title="Reset race"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-300 transition-colors hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Manual Timeline Scrubber */}
              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span>Scrub RNN Time Step</span>
                  <div className="flex items-center gap-1">
                    <Gauge className="h-3 w-3 text-slate-500" />
                    {[0.5, 1, 2].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onChangeSpeed(s)}
                        className={`rounded px-1 py-0.5 text-[9px] transition-colors cursor-pointer ${
                          speed === s
                            ? 'bg-cyan-500/25 text-cyan-200 font-semibold'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={maxStep}
                  step={0.05}
                  value={rnnProgress}
                  onChange={(e) => onScrub(parseFloat(e.target.value))}
                  className="lens-slider"
                />
              </div>
            </div>
          </div>
        )}
      </motion.section>

      {/* Bottom Dynamic 1-Sentence Takeaway Banner */}
      <motion.div
        key={`${scenario.id}-${currentTakeaway}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-auto fixed right-3 bottom-4 left-3 z-20 mx-auto max-w-2xl rounded-2xl px-4 py-3 glass-panel"
      >
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/18 border border-cyan-400/35 text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-200">
            {currentTakeaway}
          </p>
        </div>
      </motion.div>
    </>
  );
}
