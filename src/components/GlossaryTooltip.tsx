import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles, X } from 'lucide-react';
import {
  GLOSSARY,
  GLOSSARY_LIST,
  type GlossaryEntry,
  type GlossaryKey,
} from '../data/glossary';
import type { ThemeMode } from '../theme';
import type { TranslationBundle } from '../i18n';

function getAccentClass(accent: GlossaryEntry['accent'], isLight: boolean) {
  const map: Record<GlossaryEntry['accent'], { text: string; pill: string }> = {
    cyan: {
      text: isLight ? 'text-sky-700' : 'text-cyan-300',
      pill: isLight
        ? 'border-sky-200 bg-sky-50 text-sky-700'
        : 'border-cyan-400/35 bg-cyan-500/12 text-cyan-300',
    },
    amber: {
      text: isLight ? 'text-amber-700' : 'text-amber-300',
      pill: isLight
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : 'border-amber-400/35 bg-amber-500/12 text-amber-300',
    },
    emerald: {
      text: isLight ? 'text-emerald-700' : 'text-emerald-300',
      pill: isLight
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
        : 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
    },
    violet: {
      text: isLight ? 'text-violet-700' : 'text-violet-300',
      pill: isLight
        ? 'border-violet-200 bg-violet-50 text-violet-800'
        : 'border-violet-400/35 bg-violet-500/12 text-violet-300',
    },
    rose: {
      text: isLight ? 'text-rose-700' : 'text-rose-300',
      pill: isLight
        ? 'border-rose-200 bg-rose-50 text-rose-800'
        : 'border-rose-400/35 bg-rose-500/12 text-rose-300',
    },
  };
  return map[accent];
}

export function TermTooltip({
  term,
  eli12,
  theme,
  t,
  label,
}: {
  term: GlossaryKey;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const baseEntry = GLOSSARY[term];
  const locEntry = t.glossary.entries[term];
  const isLight = theme === 'light';
  const style = getAccentClass(baseEntry.accent, isLight);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`inline-flex items-center border-b border-dotted pb-[1px] font-medium transition-opacity cursor-help ${style.text} border-current/60 hover:opacity-80`}
      >
        {label ?? locEntry.term}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-auto absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-xl p-3 text-start lens-surface-strong"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`font-display text-xs font-semibold ${style.text}`}>
                {locEntry.term}
              </span>
              <span
                className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${style.pill}`}
              >
                {locEntry.shortTag}
              </span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
              {eli12 ? locEntry.eli12 : locEntry.standard}
            </p>
            {baseEntry.formula && !eli12 && (
              <div
                dir="ltr"
                className={`mt-2 rounded-md border px-2 py-1 font-mono text-[10px] ${
                  isLight
                    ? 'border-slate-200 bg-slate-50 text-sky-800'
                    : 'border-slate-700/70 bg-slate-950/75 text-cyan-200'
                }`}
              >
                {baseEntry.formula}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}

export function GlossaryDrawer({
  open,
  onClose,
  eli12,
  theme,
  t,
  onToggleEli12,
}: {
  open: boolean;
  onClose: () => void;
  eli12: boolean;
  theme: ThemeMode;
  t: TranslationBundle;
  onToggleEli12: () => void;
}) {
  const isLight = theme === 'light';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className={`fixed inset-0 z-40 backdrop-blur-xs ${
              isLight ? 'bg-slate-900/20' : 'bg-black/50'
            }`}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="fixed top-3 end-3 bottom-3 z-50 flex w-[calc(100vw-1.5rem)] max-w-sm flex-col rounded-2xl lens-surface-strong overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-cyan)]" />
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {t.glossary.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label={t.glossary.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5">
              <span className="text-xs text-[var(--text-secondary)]">
                {t.glossary.readingLevel}
              </span>
              <button
                type="button"
                onClick={onToggleEli12}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  eli12
                    ? isLight
                      ? 'border-amber-300 bg-amber-50 text-amber-800'
                      : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {eli12 ? t.glossary.eli12Level : t.glossary.standardLevel}
              </button>
            </div>

            <div className="lens-scroll flex-1 space-y-2.5 overflow-y-auto p-3.5">
              {GLOSSARY_LIST.map((item) => {
                const loc = t.glossary.entries[item.key];
                const style = getAccentClass(item.accent, isLight);
                return (
                  <div key={item.key} className="rounded-xl p-3 lens-subpanel">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-display text-xs font-semibold ${style.text}`}>
                        {loc.term}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase ${style.pill}`}
                      >
                        {loc.shortTag}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {eli12 ? loc.eli12 : loc.standard}
                    </p>
                    {item.formula && !eli12 && (
                      <div
                        dir="ltr"
                        className={`mt-2 rounded-md border px-2 py-1 font-mono text-[10px] ${
                          isLight
                            ? 'border-slate-200 bg-white text-sky-800'
                            : 'border-slate-800 bg-[#050810] text-cyan-200/90'
                        }`}
                      >
                        {item.formula}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
