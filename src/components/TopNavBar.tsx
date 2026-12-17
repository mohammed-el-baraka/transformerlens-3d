import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Compass,
  Globe,
  HelpCircle,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { ActiveModule } from '../scenes/SceneEnvironment';
import type { ThemeMode } from '../theme';
import {
  LANGUAGES,
  getLanguageMeta,
  type LanguageCode,
  type TranslationBundle,
} from '../i18n';

interface TopNavBarProps {
  activeModule: ActiveModule;
  onSelectModule: (mod: ActiveModule) => void;
  eli12: boolean;
  onToggleEli12: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: LanguageCode;
  onChangeLang: (lang: LanguageCode) => void;
  t: TranslationBundle;
  onStartTour: () => void;
  onResetCamera: () => void;
  onOpenGlossary: () => void;
}

export function TopNavBar({
  activeModule,
  onSelectModule,
  eli12,
  onToggleEli12,
  theme,
  onToggleTheme,
  lang,
  onChangeLang,
  t,
  onStartTour,
  onResetCamera,
  onOpenGlossary,
}: TopNavBarProps) {
  const isLight = theme === 'light';
  const [langOpen, setLangOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const currentLangMeta = getLanguageMeta(lang);

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [langOpen]);

  const modules: Array<{
    id: ActiveModule;
    num: string;
    label: string;
    shortLabel: string;
  }> = [
    { id: 'race', num: '1', label: t.nav.race, shortLabel: t.nav.raceShort },
    { id: 'brain', num: '2', label: t.nav.brain, shortLabel: t.nav.brainShort },
    { id: 'generate', num: '3', label: t.nav.generate, shortLabel: t.nav.generateShort },
  ];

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
            {t.meta.appName}
          </span>
        </div>

        {/* Desktop Minimal 3-Tab Switcher */}
        <nav
          data-tour="module-tabs"
          aria-label="Modules"
          className="pointer-events-auto hidden md:flex items-center gap-0.5 rounded-full p-1 lens-surface"
        >
          {modules.map((m) => {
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
                <span className="relative z-10 font-display whitespace-nowrap">
                  {m.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Minimal Right Actions: Tour, Language, Theme, ELI12, Reset, Glossary */}
        <div
          data-tour="toolbar-controls"
          className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 rounded-full p-1 lens-surface"
        >
          {/* Guided Tour Button */}
          <button
            type="button"
            onClick={onStartTour}
            title={t.nav.tourTooltip}
            className={`flex h-7 items-center gap-1 rounded-full px-2 sm:px-2.5 text-xs font-medium transition-colors cursor-pointer ${
              isLight
                ? 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                : 'bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.nav.tour}</span>
          </button>

          {/* Language Picker */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((v) => !v)}
              title={t.nav.language}
              aria-label={t.nav.language}
              className="flex h-7 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="font-mono text-[10.5px] font-semibold">
                {currentLangMeta.shortLabel}
              </span>
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute top-full end-0 mt-2 w-40 rounded-xl p-1.5 lens-surface-strong z-50"
                >
                  {LANGUAGES.map((item) => {
                    const selected = item.code === lang;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          onChangeLang(item.code);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                          selected
                            ? isLight
                              ? 'bg-sky-50 text-sky-900 font-semibold'
                              : 'bg-cyan-500/18 text-cyan-200 font-semibold'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <span>{item.nativeName}</span>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isLight ? t.nav.switchToDark : t.nav.switchToLight}
            aria-label={isLight ? t.nav.switchToDark : t.nav.switchToLight}
            className="flex h-7 items-center gap-1 rounded-full px-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {isLight ? (
              <Moon className="h-3.5 w-3.5 text-slate-700" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span className="hidden lg:inline">
              {isLight ? t.nav.darkMode : t.nav.lightMode}
            </span>
          </button>

          {/* ELI12 Toggle */}
          <button
            type="button"
            onClick={onToggleEli12}
            title={t.nav.eli12Tooltip}
            className={`flex h-7 items-center gap-1 rounded-full px-2 text-xs font-medium transition-colors cursor-pointer ${
              eli12
                ? isLight
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-amber-500/20 text-amber-200'
                : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.nav.eli12}</span>
          </button>

          <button
            type="button"
            onClick={onResetCamera}
            title={t.nav.resetCamera}
            aria-label={t.nav.resetCamera}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onOpenGlossary}
            title={t.nav.glossary}
            aria-label={t.nav.glossary}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Mobile 3-Tab Switcher */}
      <nav
        data-tour="module-tabs-mobile"
        aria-label="Mobile Modules"
        className="pointer-events-auto mx-auto flex w-full max-w-md md:hidden items-center gap-1 rounded-full p-1 lens-surface"
      >
        {modules.map((m) => {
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
