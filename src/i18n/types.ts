import type { GlossaryKey } from '../data/glossary';
import type { AttentionHeadId, SemanticClusterId } from '../data/transformerEngine';

export type LanguageCode = 'en' | 'zh' | 'pt' | 'es' | 'fr' | 'ar' | 'de';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', shortLabel: '中文', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', shortLabel: 'PT', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', shortLabel: 'ES', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', shortLabel: 'FR', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', shortLabel: 'عربي', dir: 'rtl' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', shortLabel: 'DE', dir: 'ltr' },
];

export interface LocalizedGlossaryEntry {
  term: string;
  shortTag: string;
  standard: string;
  eli12: string;
}

export interface TourStepCopy {
  title: string;
  body: string;
  eli12Body: string;
}

export interface TranslationBundle {
  meta: {
    appName: string;
    pageTitle: string;
  };
  nav: {
    race: string;
    raceShort: string;
    brain: string;
    brainShort: string;
    generate: string;
    generateShort: string;
    lightMode: string;
    darkMode: string;
    switchToLight: string;
    switchToDark: string;
    eli12: string;
    eli12Tooltip: string;
    tour: string;
    tourTooltip: string;
    resetCamera: string;
    glossary: string;
    language: string;
  };
  race: {
    trophyTitle: string;
    marsTitle: string;
    sideBySide: string;
    rnn: string;
    transformer: string;
    playRace: string;
    pause: string;
    resume: string;
    replay: string;
    reset: string;
    attnShort: string;
    rnnTrackLabel: string;
    rnnTrackLabelEli12: string;
    tfTrackLabel: string;
    tfTrackLabelEli12: string;
    memSuffix: string;
    fadedBadge: string;
    fadedBadgeEli12: string;
    instantBadge: string;
    instantBadgeEli12: string;
    takeaways: Record<
      'trophy' | 'mars',
      {
        standard: { idle: string; midway: string; complete: string };
        eli12: { idle: string; midway: string; complete: string };
      }
    >;
  };
  brain: {
    stepTokenize: string;
    stepEmbed: string;
    stepAttention: string;
    customSentenceLabel: string;
    customPlaceholder: string;
    analyzeLabel: string;
    tokensLabel: string;
    posEncodingLabel: string;
    wavesOn: string;
    wavesOff: string;
    details: string;
    topPct: string;
    dragToOrbit: string;
    embeddingSpaceLabel: string;
    clickToInspect: string;
    vectorLabel: string;
    subword: string;
    word: string;
    posShort: string;
    qkvButton: string;
    qkvTooltip: string;
    queryBadge: string;
    queryBadgeEli12: string;
    axes: {
      x: string;
      xEli12: string;
      y: string;
      yEli12: string;
      z: string;
      zEli12: string;
    };
    heads: Record<AttentionHeadId, string>;
    clusters: Record<SemanticClusterId, { label: string; eli12: string }>;
    vectorDims: [string, string, string, string, string, string, string, string];
    presets: Record<
      'trophy' | 'bank' | 'royal' | 'storm',
      { title: string; tag: string; insightStandard: string; insightEli12: string }
    >;
    customInsightStandard: string;
    customInsightEli12: string;
    takeawayTokenizeStandard: string;
    takeawayTokenizeEli12: string;
    takeawayEmbedStandard: string;
    takeawayEmbedEli12: string;
    takeawayQkvStandard: string;
    takeawayQkvEli12: string;
    queryIntentPronounEli12: string;
    queryIntentActionEli12: string;
    queryIntentDefaultEli12: string;
  };
  generate: {
    promptShort: string;
    undo: string;
    reset: string;
    temperature: string;
    topP: string;
    rollNext: string;
    rolling: string;
    auto: string;
    stop: string;
    decoderHead: string;
    cutOff: string;
    vipCutoff: string;
    topPCutoff: string;
    entropyTitle: string;
    prompts: Record<'robot' | 'wizard' | 'trophy' | 'mars', string>;
    takeawayColdStandard: string;
    takeawayColdEli12: string;
    takeawayHotStandard: string;
    takeawayHotEli12: string;
    takeawayCutoffStandard: string;
    takeawayCutoffEli12: string;
    takeawayDefaultStandard: string;
    takeawayDefaultEli12: string;
  };
  glossary: {
    title: string;
    readingLevel: string;
    standardLevel: string;
    eli12Level: string;
    close: string;
    entries: Record<GlossaryKey, LocalizedGlossaryEntry>;
  };
  tour: {
    stepOf: string;
    back: string;
    next: string;
    finish: string;
    skip: string;
    steps: [
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
      TourStepCopy,
    ];
  };
  error: {
    webglTitle: string;
    webglDesc: string;
  };
}
