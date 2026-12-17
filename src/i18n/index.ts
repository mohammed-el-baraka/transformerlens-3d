import { en } from './locales/en';
import { zh } from './locales/zh';
import { pt } from './locales/pt';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { ar } from './locales/ar';
import { de } from './locales/de';
import { LANGUAGES, type LanguageCode, type TranslationBundle } from './types';

export { LANGUAGES };
export type { LanguageCode, TranslationBundle };

const BUNDLES: Record<LanguageCode, TranslationBundle> = {
  en,
  zh,
  pt,
  es,
  fr,
  ar,
  de,
};

export function getTranslations(lang: LanguageCode): TranslationBundle {
  return BUNDLES[lang] ?? en;
}

export function getLanguageMeta(lang: LanguageCode) {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

export function formatTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

const LANG_STORAGE_KEY = 'transformerlens-lang';

export function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved && saved in BUNDLES) {
    return saved as LanguageCode;
  }
  const nav = window.navigator.language?.slice(0, 2).toLowerCase();
  if (nav && nav in BUNDLES) {
    return nav as LanguageCode;
  }
  return 'en';
}

export function saveLanguage(lang: LanguageCode): void {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  }
}
