import { motion } from 'framer-motion';
import {
  BookOpen,
  Compass,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ActiveModule } from '../scenes/SceneEnvironment';
import type { ThemeMode } from '../theme';

interface TopNavBarProps {
  activeModule: ActiveModule;
  onSelectModule: (mod: ActiveModule) => void;
  eli12: boolean;
  onToggleEli12: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetCamera: () => void;
  onOpenGlossary: () => void;
}

const MODULES: Array<{
  id: ActiveModule;
  num: string;
  label: string;
  shortLabel: string;
}> = [
  { id: 'race', num: '1', label: 'RNN vs Attention', shortLabel: '1. Race' },
  { id: 'brain', num: '2', label: 'Inside the Brain', shortLabel: '2. Brain' },
  { id: 'generate', num: '3', label: 'Generate Text', shortLabel: '3. Generate' },
];

export function TopNavBar({
  activeModule,
  onSelectModule,
  eli12,
  onToggleEli12,
  theme,
  onToggleTheme,
  onResetCamera,
  onOpenGlossary,
}: TopNavBarProps) {
  const isLight = theme === 'light';

  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex flex-col gap-2 px-3 pt-3 sm:px-5 sm:pt-3.5">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2">
        {/* Minimal Brand Mark */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full px-3 py-1.5 lens-surface">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none">
            <path
              d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
              stroke={isLight ? '#0284c7' : '#22d3ee'}
              strokeWidth="2"
            />
            <circle cx="12" cy="12" r="2.8" fill={isLight ? '#0284c7' : '#22d3ee'} />
          </svg>
          <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
            TransformerLens
          </span>
        </div>

        {/* Desktop Minimal 3-Tab Switcher */}
        <nav
          aria-label="Modules"
          className="pointer-events-auto hidden md:flex items-center gap-0.5 rounded-full p-1 lens-surface"
        >
          {MODULES.map((m) => {
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModule(m.id)}
                className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-nav-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className={`absolute inset-0 rounded-full border ${
                      isLight
                        ? 'bg-sky-50 border-sky-200 shadow-xs'
                        : 'bg-cyan-500/18 border-cyan-400/40'
                    }`}
                  />
                )}
                <span className="relative z-10 font-mono text-[10px] text-[var(--accent-cyan)]">
                  {m.num}
                </span>
                <span className="relative z-10 font-display">{m.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Minimal Right Actions: Theme, ELI12, Reset, Glossary */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full p-1 lens-surface">
          <button
            type="button"
            onClick={onToggleTheme}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {isLight ? (
              <Moon className="h-3.5 w-3.5 text-slate-700" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span className="hidden sm:inline">{isLight ? 'Dark' : 'Light'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleEli12}
            title="Toggle Explain Like I'm 12 mode"
            className={`flex h-7 items-center gap-1 rounded-full px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              eli12
                ? isLight
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-amber-500/20 text-amber-200'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>ELI12</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title="Reset 3D camera"
            aria-label="Reset 3D camera"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenGlossary}
            title="Open Glossary"
            aria-label="Open Glossary"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile 3-Tab Switcher */}
      <nav
        aria-label="Mobile Modules"
        className="pointer-events-auto mx-auto flex w-full max-w-md md:hidden items-center gap-1 rounded-full p-1 lens-surface"
      >
        {MODULES.map((m) => {
          const active = activeModule === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id)}
              className={`relative flex-1 rounded-full py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="active-nav-tab-mobile"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className={`absolute inset-0 rounded-full border ${
                    isLight
                      ? 'bg-sky-50 border-sky-200'
                      : 'bg-cyan-500/18 border-cyan-400/40'
                  }`}
                />
              )}
              <span className="relative z-10 font-display">{m.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
