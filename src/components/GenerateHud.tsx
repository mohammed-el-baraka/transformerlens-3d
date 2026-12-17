import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Dices,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  GENERATION_PROMPTS,
  type ComputedCandidate,
  type GenerationPrompt,
} from '../data/generationEngine';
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
  onSelectPrompt: (prompt: GenerationPrompt) => void;
  onChangeTemperature: (t: number) => void;
  onChangeTopP: (p: number) => void;
  onRollNext: () => void;
  onToggleAuto: () => void;
  onUndo: () => void;
  onReset: () => void;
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
  onSelectPrompt,
  onChangeTemperature,
  onChangeTopP,
  onRollNext,
  onToggleAuto,
  onUndo,
  onReset,
}: GenerateHudProps) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const tempMood =
    temperature <= 0.35
      ? { label: eli12 ? 'Robot Safe' : 'Deterministic', color: 'text-cyan-300' }
      : temperature <= 0.95
        ? { label: eli12 ? 'Smart Mix' : 'Balanced', color: 'text-emerald-300' }
        : temperature <= 1.45
          ? { label: eli12 ? 'Imaginative' : 'Creative', color: 'text-violet-300' }
          : { label: eli12 ? 'Wild Chaos' : 'Chaotic', color: 'text-amber-300' };

  const topCandidate = candidates[0];
  const takeaway =
    temperature <= 0.35
      ? eli12
        ? `Temperature is icy cold (${temperature.toFixed(2)})! "${topCandidate.token}" hogs ${Math.round(topCandidate.rawProb * 100)}% of the pie, so the AI plays it super safe.`
        : `Low temperature (${temperature.toFixed(2)}) sharpens Softmax into a spike: "${topCandidate.token}" commands ${(topCandidate.rawProb * 100).toFixed(1)}% probability.`
      : temperature >= 1.45
        ? eli12
          ? `Temperature is cranked hot (${temperature.toFixed(2)})! The pillars flatten out so wild surprise words can steal the roll.`
          : `High temperature (${temperature.toFixed(2)}) flattens logits before Softmax (${entropyBits} bits entropy), giving low-ranked tail tokens real sampling weight.`
        : nucleusCount < candidates.length
          ? eli12
            ? `Top-p (${Math.round(topP * 100)}%) keeps the ${nucleusCount} smartest words inside the VIP velvet rope and blocks ${candidates.length - nucleusCount} weird outliers!`
            : `Nucleus sampling (Top-p = ${topP.toFixed(2)}) retains ${nucleusCount} of ${candidates.length} candidates and zeros out the ${candidates.length - nucleusCount} low-probability tail tokens.`
          : eli12
            ? `Click "Roll & Append" (or click any 3D glowing pillar!) to pick the next word and watch the whole prediction graph update live.`
            : `Transformers generate text autoregressively—predicting one probability distribution at a time, sampling a token, and feeding it back in.`;

  return (
    <>
      {/* Top Center Live Growing Sentence Strip */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto fixed top-[104px] md:top-[74px] right-3 left-3 z-20 mx-auto max-w-3xl rounded-2xl px-4 py-3 glass-panel"
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Live Autoregressive Sequence
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={generatedTokens.length === 0 || isRolling}
              title="Remove last generated token"
              className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-slate-600 hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="h-3 w-3" />
              Undo
            </button>
            <button
              type="button"
              onClick={onReset}
              disabled={generatedTokens.length === 0}
              title="Reset prompt"
              className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2 py-1 font-mono text-[10px] text-slate-300 transition-colors hover:border-slate-600 hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5 text-sm leading-relaxed">
          {prompt.starterTokens.map((tok, i) => (
            <span key={`starter-${i}`} className="text-slate-300 font-medium">
              {tok}
            </span>
          ))}

          {generatedTokens.map((entry, idx) => (
            <motion.span
              key={`gen-${idx}-${entry.token}`}
              initial={{ opacity: 0, scale: 0.78, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="inline-flex items-baseline gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/18 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.22)]"
            >
              <span>{entry.token}</span>
              <span className="text-[9px] font-normal text-emerald-300/80">
                {Math.round(entry.probWhenChosen * 100)}%
              </span>
            </motion.span>
          ))}

          <span className="inline-flex items-center rounded-lg border border-dashed border-cyan-400/60 bg-cyan-500/12 px-2 py-0.5 font-mono text-xs font-semibold text-cyan-300 animate-pulse">
            {isRolling ? 'sampling…' : '[ next? ]'}
          </span>
        </div>
      </motion.div>

      {/* Left Sampling Control Panel */}
      <motion.section
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.28 }}
        className="pointer-events-auto fixed top-[224px] md:top-[184px] left-3 sm:left-5 z-20 flex max-h-[calc(100vh-300px)] md:max-h-[calc(100vh-265px)] w-[calc(100vw-1.5rem)] max-w-[336px] flex-col rounded-2xl glass-panel overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-slate-800/75 px-4 py-3 shrink-0">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
              Module 03 · Next-Token Decoder
            </span>
            <h1 className="font-display text-sm font-bold text-white">
              <TermTooltip term="logits" eli12={eli12} label="Logits" />,{' '}
              <TermTooltip term="softmax" eli12={eli12} label="Softmax" /> & Sampling
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800/80 hover:text-white cursor-pointer"
            aria-label={collapsed ? 'Expand sampling controls' : 'Collapse sampling controls'}
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
          </button>
        </div>

        {!collapsed && (
          <div className="lens-scroll flex-1 space-y-4 overflow-y-auto p-4">
            {/* Prompt Picker */}
            <div className="grid grid-cols-2 gap-1.5">
              {GENERATION_PROMPTS.map((p) => {
                const active = p.id === prompt.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectPrompt(p)}
                    className={`rounded-xl border px-2.5 py-1.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-display text-[11px] font-semibold truncate">
                      {p.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Temperature Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-slate-200">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  <TermTooltip term="temperature" eli12={eli12} label="Temperature" />
                </span>
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono text-[10px] font-medium ${tempMood.color}`}>
                    {tempMood.label}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                    {temperature.toFixed(2)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0.1}
                max={2.0}
                step={0.05}
                value={temperature}
                onChange={(e) => onChangeTemperature(parseFloat(e.target.value))}
                className="lens-slider amber"
              />
              <div className="flex justify-between font-mono text-[9px] text-slate-500">
                <span>0.1 Safe Spike</span>
                <span>1.0 Natural</span>
                <span>2.0 Flat Chaos</span>
              </div>
            </div>

            {/* Top-p Nucleus Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  <TermTooltip term="top-p" eli12={eli12} label="Top-p (Nucleus)" />
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-violet-300">
                    {nucleusCount}/{candidates.length} active
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] font-bold text-violet-300">
                    {topP.toFixed(2)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={topP}
                onChange={(e) => onChangeTopP(parseFloat(e.target.value))}
                className="lens-slider violet"
              />
              <div className="flex justify-between font-mono text-[9px] text-slate-500">
                <span>0.10 Strictest</span>
                <span>0.90 Standard</span>
                <span>1.00 Keep All</span>
              </div>
            </div>

            {/* Legend & Entropy Readout */}
            <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-3 py-2 font-mono text-[10px]">
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-1 text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" />
                  Safe
                </span>
                <span className="flex items-center gap-1 text-violet-300">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  Creative
                </span>
                <span className="flex items-center gap-1 text-amber-300">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Wild
                </span>
              </div>
              <span className="text-slate-400" title="Shannon entropy of active choices">
                H={entropyBits}b
              </span>
            </div>

            {/* Action Buttons: Roll & Auto-Generate */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={onRollNext}
                disabled={isRolling}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 px-3.5 py-2.5 font-display text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.35)] transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-65 cursor-pointer"
              >
                <Dices className={`h-4 w-4 ${isRolling ? 'animate-spin' : ''}`} />
                {isRolling ? 'Rolling...' : 'Roll & Append'}
              </button>

              <button
                type="button"
                onClick={onToggleAuto}
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2.5 font-display text-xs font-semibold transition-all cursor-pointer ${
                  autoGenerate
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {autoGenerate ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Auto
                  </>
                )}
              </button>
            </div>

            <p className="text-center font-mono text-[10px] text-slate-500">
              Tip: Click any glowing 3D pillar to pick it manually!
            </p>
          </div>
        )}
      </motion.section>

      {/* Bottom Takeaway Banner */}
      <motion.div
        key={`${temperature.toFixed(1)}-${topP.toFixed(1)}-${nucleusCount}-${eli12}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="pointer-events-auto fixed right-3 bottom-4 left-3 z-20 mx-auto max-w-2xl rounded-2xl px-4 py-3 glass-panel"
      >
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-500/18 border border-emerald-400/35 text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-slate-200">
            {takeaway}
          </p>
        </div>
      </motion.div>
    </>
  );
}
