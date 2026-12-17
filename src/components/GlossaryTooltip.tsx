import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles, X } from 'lucide-react';
import {
  GLOSSARY,
  GLOSSARY_LIST,
  type GlossaryEntry,
  type GlossaryKey,
} from '../data/glossary';

const ACCENT_STYLES: Record<
  GlossaryEntry['accent'],
  { border: string; text: string; bg: string }
> = {
  cyan: {
    border: 'border-cyan-400/40',
    text: 'text-cyan-300',
    bg: 'bg-cyan-500/12',
  },
  amber: {
    border: 'border-amber-400/40',
    text: 'text-amber-300',
    bg: 'bg-amber-500/12',
  },
  emerald: {
    border: 'border-emerald-400/40',
    text: 'text-emerald-300',
    bg: 'bg-emerald-500/12',
  },
  violet: {
    border: 'border-violet-400/40',
    text: 'text-violet-300',
    bg: 'bg-violet-500/12',
  },
  rose: {
    border: 'border-rose-400/40',
    text: 'text-rose-300',
    bg: 'bg-rose-500/12',
  },
};

export function TermTooltip({
  term,
  eli12,
  label,
}: {
  term: GlossaryKey;
  eli12: boolean;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = GLOSSARY[term];
  const style = ACCENT_STYLES[entry.accent];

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
        className={`inline-flex items-center gap-1 border-b border-dotted pb-[1px] font-medium transition-colors cursor-help ${style.text} border-current/60 hover:brightness-125`}
      >
        {label ?? entry.term}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-auto absolute bottom-full left-1/2 z-50 mb-2 w-68 -translate-x-1/2 rounded-xl p-3 text-left shadow-2xl glass-panel"
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`font-display text-xs font-semibold ${style.text}`}>
                {entry.term}
              </span>
              <span
                className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider ${style.border} ${style.bg} ${style.text}`}
              >
                {entry.shortTag}
              </span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
              {eli12 ? entry.eli12 : entry.standard}
            </p>
            {entry.formula && !eli12 && (
              <div className="mt-2 rounded-md border border-slate-700/70 bg-slate-950/70 px-2 py-1 font-mono text-[10px] text-cyan-200/90">
                {entry.formula}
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
  onToggleEli12,
}: {
  open: boolean;
  onClose: () => void;
  eli12: boolean;
  onToggleEli12: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-3 right-3 bottom-3 z-50 flex w-[calc(100vw-1.5rem)] max-w-md flex-col rounded-2xl glass-panel overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-white">
                    Transformer Field Guide
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {eli12 ? 'Everyday analogies (ELI12 active)' : 'Plain-English ML intuition'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800/80 hover:text-white cursor-pointer"
                aria-label="Close field guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-800/70 px-5 py-2.5 flex items-center justify-between bg-slate-900/35">
              <span className="text-[11px] text-slate-400">Explanation style</span>
              <button
                type="button"
                onClick={onToggleEli12}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                  eli12
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                    : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {eli12 ? "Explain Like I'm 12: ON" : "Switch to Explain Like I'm 12"}
              </button>
            </div>

            <div className="lens-scroll flex-1 space-y-2.5 overflow-y-auto p-4">
              {GLOSSARY_LIST.map((item) => {
                const style = ACCENT_STYLES[item.accent];
                return (
                  <div
                    key={item.key}
                    className="rounded-xl border border-slate-800/80 bg-slate-950/55 p-3.5 transition-colors hover:border-slate-700"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-display text-xs font-semibold ${style.text}`}>
                        {item.term}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider ${style.border} ${style.bg} ${style.text}`}
                      >
                        {item.shortTag}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {eli12 ? item.eli12 : item.standard}
                    </p>
                    {item.formula && !eli12 && (
                      <div className="mt-2 rounded-md border border-slate-800 bg-[#050810] px-2.5 py-1 font-mono text-[10px] text-cyan-200/85">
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
