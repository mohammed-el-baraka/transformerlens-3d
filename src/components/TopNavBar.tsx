import { motion } from 'framer-motion';
import {
  BookOpen,
  Brain,
  Compass,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import type { ActiveModule } from '../scenes/SceneEnvironment';

interface TopNavBarProps {
  activeModule: ActiveModule;
  onSelectModule: (mod: ActiveModule) => void;
  eli12: boolean;
  onToggleEli12: () => void;
  onResetCamera: () => void;
  onOpenGlossary: () => void;
}

const MODULES: Array<{
  id: ActiveModule;
  num: string;
  label: string;
  shortLabel: string;
  icon: typeof Zap;
}> = [
  {
    id: 'race',
    num: '01',
    label: 'Before Transformers',
    shortLabel: 'RNN Race',
    icon: Zap,
  },
  {
    id: 'brain',
    num: '02',
    label: 'Inside the Brain',
    shortLabel: 'Brain 3D',
    icon: Brain,
  },
  {
    id: 'generate',
    num: '03',
    label: 'Text Generation',
    shortLabel: 'Generate',
    icon: Wand2,
  },
];

export function TopNavBar({
  activeModule,
  onSelectModule,
  eli12,
  onToggleEli12,
  onResetCamera,
  onOpenGlossary,
}: TopNavBarProps) {
  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex flex-col gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="flex items-center justify-between gap-2">
        {/* Brand Emblem */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl px-3 py-2 glass-pill">
          <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400/25 via-violet-500/20 to-amber-400/20 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.28)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
              <path
                d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
                stroke="#22d3ee"
                strokeWidth="1.8"
              />
              <circle cx="12" cy="12" r="2.7" fill="#22d3ee" />
              <path
                d="M12 2V9.3M21 7L14.3 10.6M21 17L14.3 13.4M12 22V14.7M3 17L9.7 13.4M3 7L9.7 10.6"
                stroke="#a78bfa"
                strokeOpacity="0.8"
                strokeWidth="1.2"
              />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold tracking-tight text-white">
                TransformerLens
              </span>
              <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 border border-cyan-400/30">
                3D
              </span>
            </div>
            <p className="hidden text-[10px] text-slate-400 lg:block">
              Interactive Architecture Explorer
            </p>
          </div>
        </div>

        {/* Desktop Center Module Stepper */}
        <nav
          aria-label="Learning Modules"
          className="pointer-events-auto hidden md:flex items-center gap-1 rounded-2xl p-1 glass-pill"
        >
          {MODULES.map((m) => {
            const Icon = m.icon;
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModule(m.id)}
                className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-module-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/22 via-sky-500/16 to-violet-500/20 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                  />
                )}
                <span className="relative z-10 font-mono text-[10px] text-cyan-300/90">
                  {m.num}
                </span>
                <Icon className="relative z-10 h-3.5 w-3.5 text-cyan-300" />
                <span className="relative z-10 font-display">{m.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: ELI12 + Reset Camera + Glossary */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleEli12}
            title="Switch between Standard intuition and Explain Like I'm 12 analogies"
            className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all cursor-pointer glass-pill ${
              eli12
                ? '!border-amber-400/60 !bg-amber-500/18 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.22)]'
                : 'text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${eli12 ? 'text-amber-300' : 'text-slate-400'}`}
            />
            <span className="hidden sm:inline">ELI12</span>
            <span
              className={`rounded px-1 py-0.5 font-mono text-[9px] uppercase ${
                eli12
                  ? 'bg-amber-400/25 text-amber-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {eli12 ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="Reset 3D camera angle"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200 cursor-pointer glass-pill"
          >
            <Compass className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenGlossary}
            title="Open Glossary & Concept Guide"
            className="flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/40 hover:text-cyan-200 cursor-pointer glass-pill"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden xl:inline">Glossary</span>
          </button>
        </div>
      </div>

      {/* Mobile Module Stepper */}
      <nav
        aria-label="Mobile Learning Modules"
        className="pointer-events-auto flex md:hidden items-center justify-between gap-1 rounded-2xl p-1 glass-pill"
      >
        {MODULES.map((m) => {
          const Icon = m.icon;
          const active = activeModule === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id)}
              className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-slate-400'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="active-module-pill-mobile"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-cyan-500/20 border border-cyan-400/40"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5 text-cyan-300" />
              <span className="relative z-10 font-display">{m.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
