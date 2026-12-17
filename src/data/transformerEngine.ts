export type SemanticClusterId =
  | 'royalty'
  | 'nature'
  | 'entity'
  | 'action'
  | 'modifier'
  | 'object'
  | 'grammar';

export interface SemanticClusterMeta {
  id: SemanticClusterId;
  label: string;
  eli12Label: string;
  color: string;
  center: [number, number, number];
}

export const SEMANTIC_CLUSTERS: Record<SemanticClusterId, SemanticClusterMeta> = {
  royalty: {
    id: 'royalty',
    label: 'Royalty & Leadership',
    eli12Label: 'Kings, Queens & Castles',
    color: '#f59e0b',
    center: [3.2, 2.1, -1.2],
  },
  nature: {
    id: 'nature',
    label: 'Nature & Places',
    eli12Label: 'Places & Outdoors',
    color: '#34d399',
    center: [-3.2, 1.8, -1.6],
  },
  entity: {
    id: 'entity',
    label: 'People & Creatures',
    eli12Label: 'Who (People & Animals)',
    color: '#38bdf8',
    center: [2.6, -0.4, 2.4],
  },
  action: {
    id: 'action',
    label: 'Actions & Motion',
    eli12Label: 'Doing Words',
    color: '#fb7185',
    center: [-2.8, -1.2, 2.2],
  },
  modifier: {
    id: 'modifier',
    label: 'Qualities & Scale',
    eli12Label: 'Describing Words',
    color: '#a78bfa',
    center: [0.3, 2.5, 1.9],
  },
  object: {
    id: 'object',
    label: 'Concrete Objects',
    eli12Label: 'Things You Can Hold',
    color: '#22d3ee',
    center: [-0.2, -1.7, -2.5],
  },
  grammar: {
    id: 'grammar',
    label: 'Grammar & Links',
    eli12Label: 'Glue Words',
    color: '#94a3b8',
    center: [0.0, -2.2, 0.2],
  },
};

export const VECTOR_DIMENSION_LABELS = [
  'Animate',
  'Authority',
  'Action',
  'Spatial',
  'Concrete',
  'Modifier',
  'Intensity',
  'Syntax',
] as const;

export type AttentionHeadId = 'grammar' | 'pronoun' | 'proximity' | 'all';

export interface AttentionHeadMeta {
  id: AttentionHeadId;
  name: string;
  shortName: string;
  color: string;
  description: string;
  eli12Description: string;
}

export const ATTENTION_HEADS: Record<AttentionHeadId, AttentionHeadMeta> = {
  grammar: {
    id: 'grammar',
    name: 'Head 1 · Grammar & Subject-Verb',
    shortName: 'Head 1: Grammar',
    color: '#22d3ee',
    description: 'Links subjects to their actions and objects across clauses.',
    eli12Description: 'Connects WHO is doing WHAT action in the sentence.',
  },
  pronoun: {
    id: 'pronoun',
    name: 'Head 2 · Pronoun & Meaning Clues',
    shortName: 'Head 2: Reference',
    color: '#f59e0b',
    description: 'Resolves pronouns ("it", "their") and disambiguates dual-meaning words like "bank".',
    eli12Description: 'Solves mystery words like "it" or "bank" by pointing at the clue words.',
  },
  proximity: {
    id: 'proximity',
    name: 'Head 3 · Local Phrases & Modifiers',
    shortName: 'Head 3: Proximity',
    color: '#a78bfa',
    description: 'Captures nearby adjectives, compound nouns, and tight phrase structure.',
    eli12Description: 'Glues neighbor words together—like "golden" + "trophy" or "dark storm".',
  },
  all: {
    id: 'all',
    name: 'All Heads Combined',
    shortName: 'Multi-Head (All)',
    color: '#34d399',
    description: 'Overlays all specialist attention heads simultaneously in 3D space.',
    eli12Description: 'Turns on all three detective beams at the exact same time!',
  },
};

export interface TokenAnalysis {
  index: number;
  text: string;
  clean: string;
  tokenId: number;
  isSubword: boolean;
  posTag: 'noun' | 'verb' | 'adj' | 'pronoun' | 'prep' | 'det' | 'conj' | 'adv' | 'punct';
  cluster: SemanticClusterId;
  embedding3D: [number, number, number];
  vector8D: number[];
  positionalEncoding: number[]; // 8 sinusoidal values
  queryIntent: string;
  queryIntentEli12: string;
  keyBadge: string;
}

export interface HeadAttentionMap {
  grammar: number[][];
  pronoun: number[][];
  proximity: number[][];
}

export interface SentenceAnalysis {
  id: string;
  sentence: string;
  tokens: TokenAnalysis[];
  attention: HeadAttentionMap;
  defaultFocusIndex: number;
  defaultHead: AttentionHeadId;
  insightStandard: string;
  insightEli12: string;
}

export interface BrainPreset {
  id: string;
  title: string;
  tag: string;
  sentence: string;
  defaultFocusWord: string;
  defaultFocusOccurrence?: number;
  defaultHead: AttentionHeadId;
  insightStandard: string;
  insightEli12: string;
}

export const BRAIN_PRESETS: BrainPreset[] = [
  {
    id: 'trophy',
    title: 'Pronoun Resolution',
    tag: 'Winograd',
    sentence: "The golden trophy didn't fit in the suitcase because it was too big",
    defaultFocusWord: 'it',
    defaultHead: 'pronoun',
    insightStandard:
      'Click "it" under Head 2: Self-Attention routes 58% of its weight straight to "trophy" and 21% to "big", resolving the ambiguity.',
    insightEli12:
      'Tap "it" on Head 2! The model sees "too big" and shines a huge spotlight back on "trophy" instead of "suitcase".',
  },
  {
    id: 'bank',
    title: 'Dual-Meaning "Bank"',
    tag: 'Polysemy',
    sentence: 'She sat by the river bank after walking from the city bank',
    defaultFocusWord: 'bank',
    defaultFocusOccurrence: 1,
    defaultHead: 'pronoun',
    insightStandard:
      'Compare both "bank" tokens! Identical word, different context: #1 attends to "river" & "sat", while #2 attends to "city" & "walking".',
    insightEli12:
      'Click the first "bank" then the second "bank"! The exact same spelling gets two totally different meanings from its neighbors.',
  },
  {
    id: 'royal',
    title: 'Semantic Clusters',
    tag: 'Embeddings',
    sentence: 'The wise king and kind queen rode their swift horse to the castle',
    defaultFocusWord: 'their',
    defaultHead: 'pronoun',
    insightStandard:
      'In 3D Embedding Space, "king", "queen", and "castle" cluster tightly in Royalty space; in Attention, "their" splits focus between both monarchs.',
    insightEli12:
      'Jump to Step B (3D Space) to see "king", "queen", and "castle" hanging out in the exact same neighborhood!',
  },
  {
    id: 'storm',
    title: 'Cause & Effect',
    tag: 'Reasoning',
    sentence: 'The dark storm clouds gathered so the hikers hurried back to camp',
    defaultFocusWord: 'hurried',
    defaultHead: 'grammar',
    insightStandard:
      'Head 1 links "hurried" to its actors ("hikers") and cause ("storm", "clouds"), showing how Transformers connect events across clauses.',
    insightEli12:
      'Tap "hurried" to see why the hikers ran—the beams trace straight back to the "storm" and "clouds"!',
  },
];

interface LexiconInfo {
  cluster: SemanticClusterId;
  pos: TokenAnalysis['posTag'];
  offset: [number, number, number];
  vec: [number, number, number, number, number, number, number, number];
  keyBadge: string;
}

const LEXICON: Record<string, LexiconInfo> = {
  // Royalty
  king: { cluster: 'royalty', pos: 'noun', offset: [0.3, 0.4, 0.1], vec: [0.9, 0.96, 0.1, -0.1, 0.4, 0.0, 0.6, -0.3], keyBadge: 'Royal · Male · Subject' },
  queen: { cluster: 'royalty', pos: 'noun', offset: [-0.3, 0.45, 0.2], vec: [0.9, 0.95, 0.1, -0.1, 0.4, 0.0, 0.6, -0.3], keyBadge: 'Royal · Female · Subject' },
  castle: { cluster: 'royalty', pos: 'noun', offset: [0.1, -0.45, -0.4], vec: [-0.2, 0.85, -0.2, 0.92, 0.78, 0.0, 0.4, -0.2], keyBadge: 'Royal · Place · Goal' },
  crown: { cluster: 'royalty', pos: 'noun', offset: [0.55, 0.15, -0.2], vec: [-0.3, 0.9, -0.2, 0.1, 0.9, 0.2, 0.5, -0.3], keyBadge: 'Royal · Object' },
  prince: { cluster: 'royalty', pos: 'noun', offset: [0.5, 0.1, 0.35], vec: [0.88, 0.8, 0.1, -0.1, 0.4, 0.0, 0.4, -0.3], keyBadge: 'Royal · Person' },
  wizard: { cluster: 'royalty', pos: 'noun', offset: [-0.45, 0.2, -0.3], vec: [0.85, 0.72, 0.2, 0.0, 0.2, 0.3, 0.7, -0.3], keyBadge: 'Mystic · Agent' },

  // Nature & Places
  river: { cluster: 'nature', pos: 'noun', offset: [-0.4, 0.2, 0.3], vec: [-0.3, -0.2, 0.2, 0.95, 0.5, 0.0, 0.4, -0.3], keyBadge: 'Water · Nature Place' },
  city: { cluster: 'nature', pos: 'noun', offset: [0.65, -0.25, -0.25], vec: [0.1, 0.3, 0.1, 0.92, 0.65, 0.0, 0.5, -0.2], keyBadge: 'Urban · Finance Place' },
  storm: { cluster: 'nature', pos: 'noun', offset: [-0.2, 0.55, -0.25], vec: [-0.1, 0.1, 0.55, 0.7, 0.2, 0.4, 0.95, -0.3], keyBadge: 'Weather · Threat Cause' },
  clouds: { cluster: 'nature', pos: 'noun', offset: [-0.45, 0.4, 0.1], vec: [-0.2, -0.1, 0.25, 0.82, 0.3, 0.1, 0.65, -0.3], keyBadge: 'Sky · Weather Subject' },
  camp: { cluster: 'nature', pos: 'noun', offset: [0.4, -0.35, 0.35], vec: [0.1, 0.0, 0.0, 0.9, 0.6, 0.0, 0.2, -0.2], keyBadge: 'Shelter · Destination' },
  mars: { cluster: 'nature', pos: 'noun', offset: [-0.6, 0.65, -0.5], vec: [-0.4, 0.1, 0.0, 0.98, 0.4, 0.0, 0.7, -0.3], keyBadge: 'Planet · Location' },
  forest: { cluster: 'nature', pos: 'noun', offset: [-0.15, 0.1, 0.55], vec: [-0.2, -0.1, 0.0, 0.94, 0.5, 0.1, 0.4, -0.3], keyBadge: 'Nature · Location' },
  mountain: { cluster: 'nature', pos: 'noun', offset: [-0.5, 0.5, 0.4], vec: [-0.4, 0.1, -0.2, 0.96, 0.7, 0.1, 0.6, -0.3], keyBadge: 'Terrain · Place' },
  library: { cluster: 'nature', pos: 'noun', offset: [0.5, -0.1, -0.4], vec: [-0.2, 0.2, -0.1, 0.9, 0.7, 0.0, 0.2, -0.2], keyBadge: 'Quiet · Place' },
  bank: { cluster: 'nature', pos: 'noun', offset: [0.18, -0.05, 0.05], vec: [-0.2, 0.35, 0.0, 0.88, 0.65, 0.0, 0.3, -0.2], keyBadge: 'Dual-Meaning Noun' },

  // Entities / People / Creatures
  horse: { cluster: 'entity', pos: 'noun', offset: [-0.35, 0.3, -0.2], vec: [0.92, 0.1, 0.55, 0.2, 0.7, 0.0, 0.5, -0.3], keyBadge: 'Animal · Mount' },
  hikers: { cluster: 'entity', pos: 'noun', offset: [0.25, 0.15, 0.3], vec: [0.94, 0.0, 0.45, 0.35, 0.5, 0.0, 0.4, -0.3], keyBadge: 'People · Plural Subject' },
  astronaut: { cluster: 'entity', pos: 'noun', offset: [0.4, 0.45, -0.25], vec: [0.95, 0.3, 0.3, 0.4, 0.4, 0.1, 0.7, -0.3], keyBadge: 'Explorer · Subject' },
  robot: { cluster: 'entity', pos: 'noun', offset: [-0.2, -0.3, -0.4], vec: [0.65, 0.1, 0.35, 0.0, 0.88, 0.1, 0.5, -0.3], keyBadge: 'AI Agent · Subject' },
  dog: { cluster: 'entity', pos: 'noun', offset: [-0.4, 0.0, 0.25], vec: [0.95, -0.1, 0.4, 0.1, 0.7, 0.0, 0.4, -0.3], keyBadge: 'Animal · Subject' },
  cat: { cluster: 'entity', pos: 'noun', offset: [-0.2, 0.15, 0.4], vec: [0.94, 0.0, 0.3, 0.1, 0.68, 0.0, 0.35, -0.3], keyBadge: 'Animal · Subject' },
  man: { cluster: 'entity', pos: 'noun', offset: [0.35, 0.1, 0.1], vec: [0.95, 0.1, 0.2, 0.0, 0.5, 0.0, 0.3, -0.3], keyBadge: 'Person · Subject' },
  woman: { cluster: 'entity', pos: 'noun', offset: [0.45, 0.15, 0.2], vec: [0.95, 0.1, 0.2, 0.0, 0.5, 0.0, 0.3, -0.3], keyBadge: 'Person · Subject' },
  she: { cluster: 'entity', pos: 'pronoun', offset: [0.1, -0.35, 0.45], vec: [0.82, 0.0, 0.0, 0.0, 0.1, 0.0, 0.1, 0.78], keyBadge: 'Pronoun · Subject' },
  he: { cluster: 'entity', pos: 'pronoun', offset: [0.18, -0.3, 0.4], vec: [0.82, 0.0, 0.0, 0.0, 0.1, 0.0, 0.1, 0.78], keyBadge: 'Pronoun · Subject' },
  they: { cluster: 'entity', pos: 'pronoun', offset: [0.05, -0.45, 0.55], vec: [0.78, 0.0, 0.0, 0.0, 0.1, 0.0, 0.1, 0.85], keyBadge: 'Plural Pronoun' },
  their: { cluster: 'entity', pos: 'pronoun', offset: [-0.05, -0.4, 0.5], vec: [0.75, 0.1, 0.0, 0.0, 0.1, 0.2, 0.1, 0.88], keyBadge: 'Possessive Pronoun' },
  her: { cluster: 'entity', pos: 'pronoun', offset: [0.0, -0.38, 0.48], vec: [0.78, 0.0, 0.0, 0.0, 0.1, 0.15, 0.1, 0.86], keyBadge: 'Possessive Pronoun' },
  his: { cluster: 'entity', pos: 'pronoun', offset: [0.08, -0.36, 0.44], vec: [0.78, 0.0, 0.0, 0.0, 0.1, 0.15, 0.1, 0.86], keyBadge: 'Possessive Pronoun' },
  it: { cluster: 'object', pos: 'pronoun', offset: [0.55, 0.25, 0.55], vec: [-0.1, 0.0, 0.0, 0.0, 0.45, 0.0, 0.1, 0.92], keyBadge: 'Pronoun · Reference' },

  // Objects
  trophy: { cluster: 'object', pos: 'noun', offset: [-0.4, 0.45, -0.25], vec: [-0.4, 0.55, -0.1, 0.0, 0.96, 0.2, 0.75, -0.3], keyBadge: 'Prize · Large Object' },
  suitcase: { cluster: 'object', pos: 'noun', offset: [0.45, -0.15, -0.35], vec: [-0.5, -0.2, -0.1, 0.55, 0.94, 0.0, 0.3, -0.3], keyBadge: 'Container · Object' },
  book: { cluster: 'object', pos: 'noun', offset: [-0.15, -0.35, 0.15], vec: [-0.3, 0.1, 0.0, 0.1, 0.88, 0.0, 0.3, -0.3], keyBadge: 'Object · Knowledge' },
  door: { cluster: 'object', pos: 'noun', offset: [0.25, 0.15, -0.45], vec: [-0.5, 0.0, 0.0, 0.65, 0.92, 0.0, 0.2, -0.3], keyBadge: 'Barrier · Object' },
  crystal: { cluster: 'object', pos: 'noun', offset: [-0.55, 0.3, 0.2], vec: [-0.3, 0.2, 0.0, 0.2, 0.94, 0.4, 0.8, -0.3], keyBadge: 'Artifact · Glowing' },
  ai: { cluster: 'object', pos: 'noun', offset: [0.0, 0.6, 0.35], vec: [0.4, 0.4, 0.3, 0.0, 0.5, 0.2, 0.8, -0.2], keyBadge: 'Technology · System' },
  transformer: { cluster: 'object', pos: 'noun', offset: [0.15, 0.7, 0.25], vec: [0.35, 0.45, 0.45, 0.1, 0.6, 0.2, 0.9, -0.2], keyBadge: 'Neural Architecture' },

  // Actions / Verbs
  fit: { cluster: 'action', pos: 'verb', offset: [0.35, 0.25, -0.15], vec: [-0.1, -0.2, 0.88, 0.45, 0.2, 0.0, 0.35, 0.1], keyBadge: 'Spatial Verb' },
  sat: { cluster: 'action', pos: 'verb', offset: [-0.35, -0.1, 0.25], vec: [0.3, -0.1, 0.82, 0.55, 0.0, 0.0, 0.15, 0.0], keyBadge: 'Posture · Rest Verb' },
  walk: { cluster: 'action', pos: 'verb', offset: [0.25, 0.1, 0.35], vec: [0.4, 0.0, 0.92, 0.6, 0.0, 0.0, 0.35, 0.0], keyBadge: 'Motion Verb' },
  walking: { cluster: 'action', pos: 'verb', offset: [0.3, 0.15, 0.3], vec: [0.4, 0.0, 0.94, 0.62, 0.0, 0.1, 0.35, 0.0], keyBadge: 'Motion Verb' },
  rode: { cluster: 'action', pos: 'verb', offset: [-0.1, 0.4, -0.2], vec: [0.5, 0.2, 0.95, 0.55, 0.1, 0.0, 0.65, 0.0], keyBadge: 'Travel · Action Verb' },
  gathered: { cluster: 'action', pos: 'verb', offset: [-0.45, 0.35, -0.35], vec: [0.0, 0.0, 0.86, 0.4, 0.0, 0.1, 0.7, 0.0], keyBadge: 'Build-Up Verb' },
  hurried: { cluster: 'action', pos: 'verb', offset: [0.45, 0.45, 0.15], vec: [0.5, 0.0, 0.96, 0.5, 0.0, 0.2, 0.88, 0.0], keyBadge: 'Urgent Action Verb' },
  bites: { cluster: 'action', pos: 'verb', offset: [-0.25, 0.3, 0.4], vec: [0.5, 0.0, 0.94, 0.0, 0.1, 0.0, 0.8, 0.0], keyBadge: 'Action Verb' },
  loves: { cluster: 'action', pos: 'verb', offset: [0.1, -0.25, 0.45], vec: [0.6, 0.0, 0.8, 0.0, -0.2, 0.3, 0.85, 0.0], keyBadge: 'Emotion Verb' },
  saw: { cluster: 'action', pos: 'verb', offset: [-0.15, -0.2, 0.1], vec: [0.5, 0.0, 0.85, 0.2, 0.0, 0.0, 0.4, 0.0], keyBadge: 'Perception Verb' },
  was: { cluster: 'action', pos: 'verb', offset: [0.55, -0.5, -0.25], vec: [0.0, 0.0, 0.45, 0.0, 0.0, 0.0, 0.0, 0.82], keyBadge: 'Linking Verb' },
  is: { cluster: 'action', pos: 'verb', offset: [0.52, -0.45, -0.2], vec: [0.0, 0.0, 0.45, 0.0, 0.0, 0.0, 0.0, 0.84], keyBadge: 'Linking Verb' },
  didn: { cluster: 'action', pos: 'verb', offset: [0.15, -0.35, -0.4], vec: [0.0, 0.0, 0.62, 0.0, 0.0, -0.3, 0.4, 0.72], keyBadge: 'Negation Auxiliary' },
  did: { cluster: 'action', pos: 'verb', offset: [0.18, -0.3, -0.35], vec: [0.0, 0.0, 0.6, 0.0, 0.0, 0.0, 0.2, 0.72], keyBadge: 'Auxiliary Verb' },

  // Modifiers / Adjectives & Adverbs
  golden: { cluster: 'modifier', pos: 'adj', offset: [0.45, 0.3, -0.2], vec: [-0.2, 0.5, 0.0, 0.0, 0.45, 0.95, 0.75, -0.2], keyBadge: 'Color · Precious Adj' },
  big: { cluster: 'modifier', pos: 'adj', offset: [-0.3, 0.45, 0.25], vec: [-0.1, 0.1, 0.0, 0.4, 0.35, 0.96, 0.9, -0.2], keyBadge: 'Size · Scale Adj' },
  small: { cluster: 'modifier', pos: 'adj', offset: [-0.4, -0.1, 0.3], vec: [-0.1, -0.1, 0.0, 0.35, 0.35, 0.94, 0.65, -0.2], keyBadge: 'Size · Scale Adj' },
  tiny: { cluster: 'modifier', pos: 'adj', offset: [-0.48, -0.18, 0.35], vec: [-0.1, -0.1, 0.0, 0.35, 0.35, 0.95, 0.72, -0.2], keyBadge: 'Size · Small Adj' },
  wise: { cluster: 'modifier', pos: 'adj', offset: [0.35, 0.45, -0.35], vec: [0.3, 0.55, 0.0, 0.0, -0.2, 0.94, 0.7, -0.2], keyBadge: 'Trait · Intellect Adj' },
  kind: { cluster: 'modifier', pos: 'adj', offset: [0.2, 0.2, 0.35], vec: [0.4, 0.2, 0.0, 0.0, -0.2, 0.93, 0.68, -0.2], keyBadge: 'Trait · Warmth Adj' },
  swift: { cluster: 'modifier', pos: 'adj', offset: [-0.45, 0.25, 0.1], vec: [0.2, 0.0, 0.65, 0.1, 0.0, 0.94, 0.82, -0.2], keyBadge: 'Speed · Motion Adj' },
  dark: { cluster: 'modifier', pos: 'adj', offset: [-0.35, -0.2, -0.45], vec: [-0.2, 0.0, 0.0, 0.2, 0.1, 0.95, 0.8, -0.2], keyBadge: 'Atmosphere · Tone Adj' },
  too: { cluster: 'modifier', pos: 'adv', offset: [-0.1, -0.35, 0.45], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.88, 0.85, 0.45], keyBadge: 'Degree Intensifier' },
  back: { cluster: 'modifier', pos: 'adv', offset: [-0.55, -0.35, -0.1], vec: [0.0, 0.0, 0.45, 0.75, 0.0, 0.65, 0.3, 0.2], keyBadge: 'Direction Adverb' },

  // Grammar / Glue
  the: { cluster: 'grammar', pos: 'det', offset: [-0.4, 0.2, 0.15], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.0, 0.98], keyBadge: 'Determiner' },
  a: { cluster: 'grammar', pos: 'det', offset: [-0.45, 0.1, 0.25], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.0, 0.97], keyBadge: 'Determiner' },
  in: { cluster: 'grammar', pos: 'prep', offset: [0.15, 0.25, -0.35], vec: [0.0, 0.0, 0.0, 0.68, 0.0, 0.0, 0.0, 0.92], keyBadge: 'Spatial Preposition' },
  by: { cluster: 'grammar', pos: 'prep', offset: [0.22, 0.2, -0.25], vec: [0.0, 0.0, 0.0, 0.65, 0.0, 0.0, 0.0, 0.9], keyBadge: 'Proximity Preposition' },
  from: { cluster: 'grammar', pos: 'prep', offset: [0.3, 0.1, -0.4], vec: [0.0, 0.0, 0.15, 0.7, 0.0, 0.0, 0.0, 0.9], keyBadge: 'Origin Preposition' },
  to: { cluster: 'grammar', pos: 'prep', offset: [0.25, -0.1, -0.25], vec: [0.0, 0.0, 0.15, 0.68, 0.0, 0.0, 0.0, 0.93], keyBadge: 'Direction Preposition' },
  after: { cluster: 'grammar', pos: 'conj', offset: [-0.15, -0.25, -0.35], vec: [0.0, 0.0, 0.1, 0.25, 0.0, 0.0, 0.1, 0.94], keyBadge: 'Time Conjunction' },
  because: { cluster: 'grammar', pos: 'conj', offset: [0.45, -0.2, 0.25], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.35, 0.96], keyBadge: 'Causal Connector' },
  so: { cluster: 'grammar', pos: 'conj', offset: [0.4, -0.25, 0.3], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.3, 0.95], keyBadge: 'Result Connector' },
  and: { cluster: 'grammar', pos: 'conj', offset: [-0.1, 0.0, 0.4], vec: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.98], keyBadge: 'Coordinator' },
  "'t": { cluster: 'grammar', pos: 'adv', offset: [0.35, -0.35, 0.1], vec: [0.0, 0.0, 0.2, 0.0, 0.0, -0.4, 0.5, 0.9], keyBadge: 'Negation Subword' },
};

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministic BPE-inspired tokenizer: splits contractions, common suffixes
 * on longer words, and punctuation so users genuinely see subword tokenization.
 */
export function tokenizeText(raw: string): Array<{ text: string; isSubword: boolean }> {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const roughPieces =
    cleaned.match(
      /[\u4e00-\u9fff]{1,2}|[\p{L}\p{N}]+(?:['’][\p{L}]+)?|[.,!?;:،؟。！？]/gu
    ) ?? [];
  const tokens: Array<{ text: string; isSubword: boolean }> = [];

  for (const piece of roughPieces) {
    if (tokens.length >= 16) break;

    const lower = piece.toLowerCase();
    // Split contractions like "didn't" -> "didn" + "'t"
    const apoIdx = piece.indexOf("'");
    if (apoIdx > 0 && apoIdx < piece.length - 1) {
      tokens.push({ text: piece.slice(0, apoIdx), isSubword: false });
      if (tokens.length < 16) {
        tokens.push({ text: piece.slice(apoIdx), isSubword: true });
      }
      continue;
    }

    // Split longer unknown words with common suffixes to demonstrate subwords
    if (!LEXICON[lower] && piece.length >= 9) {
      const suffixMatch = piece.match(/^([A-Za-z]{4,})(ing|ed|tion|ness|ment|ly)$/i);
      if (suffixMatch) {
        tokens.push({ text: suffixMatch[1], isSubword: false });
        if (tokens.length < 16) {
          tokens.push({ text: `##${suffixMatch[2]}`, isSubword: true });
        }
        continue;
      }
    }

    tokens.push({ text: piece, isSubword: false });
  }

  return tokens;
}

/**
 * Authentic sinusoidal Positional Encoding from Vaswani et al. (2017):
 * PE(pos, 2i) = sin(pos / 10000^(2i/d))
 * PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
 */
export function computePositionalEncoding(pos: number, dims = 8): number[] {
  const pe: number[] = [];
  for (let i = 0; i < dims; i++) {
    const pairIdx = Math.floor(i / 2);
    const angle = pos / Math.pow(10000, (2 * pairIdx) / dims);
    const val = i % 2 === 0 ? Math.sin(angle * 2.2) : Math.cos(angle * 2.2);
    pe.push(Number(val.toFixed(3)));
  }
  return pe;
}

function inferUnknownLexicon(clean: string): LexiconInfo {
  const hash = deterministicHash(clean);
  const rand = (shift: number) => (((hash >> shift) & 255) / 255) * 2 - 1;

  if (/^[.,!?;:]$/.test(clean)) {
    return {
      cluster: 'grammar',
      pos: 'punct',
      offset: [rand(0) * 0.4, rand(4) * 0.4, rand(8) * 0.4],
      vec: [0, 0, 0, 0, 0, 0, 0.1, 0.95],
      keyBadge: 'Punctuation',
    };
  }
  if (/(ing|ed|ize|ate)$/.test(clean)) {
    return {
      cluster: 'action',
      pos: 'verb',
      offset: [rand(0) * 0.65, rand(5) * 0.55, rand(10) * 0.6],
      vec: [0.2, 0.0, 0.85, 0.2, 0.0, 0.1, 0.4, 0.0],
      keyBadge: 'Action · Verb',
    };
  }
  if (/(ly|ful|ous|ive|able|est|er)$/.test(clean)) {
    return {
      cluster: 'modifier',
      pos: 'adj',
      offset: [rand(1) * 0.65, rand(6) * 0.55, rand(11) * 0.6],
      vec: [0.0, 0.1, 0.1, 0.0, 0.1, 0.9, 0.55, -0.1],
      keyBadge: 'Descriptive Modifier',
    };
  }

  const buckets: SemanticClusterId[] = ['object', 'entity', 'nature', 'modifier', 'action'];
  const cluster = buckets[hash % buckets.length];
  const pos: TokenAnalysis['posTag'] =
    cluster === 'action' ? 'verb' : cluster === 'modifier' ? 'adj' : 'noun';
  const baseVec: [number, number, number, number, number, number, number, number] = [
    cluster === 'entity' ? 0.8 : rand(0) * 0.3,
    rand(3) * 0.4,
    cluster === 'action' ? 0.85 : rand(6) * 0.3,
    cluster === 'nature' ? 0.85 : rand(9) * 0.3,
    cluster === 'object' ? 0.85 : rand(12) * 0.35,
    cluster === 'modifier' ? 0.88 : rand(15) * 0.25,
    0.25 + Math.abs(rand(18)) * 0.5,
    -0.15,
  ];
  return {
    cluster,
    pos,
    offset: [rand(2) * 0.7, rand(7) * 0.6, rand(12) * 0.7],
    vec: baseVec,
    keyBadge: `${SEMANTIC_CLUSTERS[cluster].label.split(' ')[0]} · Concept`,
  };
}

function softmaxRow(scores: number[]): number[] {
  const maxVal = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - maxVal));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => Number((e / sum).toFixed(4)));
}

function describeQueryIntent(tok: { clean: string; posTag: TokenAnalysis['posTag'] }): {
  standard: string;
  eli12: string;
} {
  if (tok.posTag === 'pronoun') {
    return {
      standard: `Seeking referent entity & context clues for "${tok.clean}"`,
      eli12: `"Hey everyone—who or what does '${tok.clean}' stand for?"`,
    };
  }
  if (tok.clean === 'bank') {
    return {
      standard: 'Disambiguating polysemy: river shore vs. financial institution',
      eli12: `"Wait—am I a muddy river bank or a money bank? Look around!"`,
    };
  }
  if (tok.posTag === 'verb') {
    return {
      standard: `Locating subject (who acted) and target object for "${tok.clean}"`,
      eli12: `"Who is doing '${tok.clean}', and why is it happening?"`,
    };
  }
  if (tok.posTag === 'adj' || tok.posTag === 'adv') {
    return {
      standard: `Binding descriptive quality "${tok.clean}" to its head noun/verb`,
      eli12: `"Which word am I describing with '${tok.clean}'?"`,
    };
  }
  if (tok.posTag === 'noun') {
    return {
      standard: `Gathering modifiers, actions & references linked to "${tok.clean}"`,
      eli12: `"Which words describe me or tell what I'm doing?"`,
    };
  }
  return {
    standard: `Linking surrounding phrase structure around "${tok.clean}"`,
    eli12: `"Connecting the words right next to '${tok.clean}'!"`,
  };
}

function buildAttentionMatrices(tokens: TokenAnalysis[]): HeadAttentionMap {
  const n = tokens.length;
  const grammarScores = Array.from({ length: n }, () => new Array<number>(n).fill(-1.6));
  const pronounScores = Array.from({ length: n }, () => new Array<number>(n).fill(-1.8));
  const proximityScores = Array.from({ length: n }, () => new Array<number>(n).fill(-2.2));

  const cleans = tokens.map((t) => t.clean);

  // Base algorithmic relationships across all sentences (including custom sentences!)
  for (let i = 0; i < n; i++) {
    const ti = tokens[i];

    for (let j = 0; j < n; j++) {
      const tj = tokens[j];
      const dist = Math.abs(i - j);

      // --- HEAD 3: PROXIMITY & LOCAL MODIFIERS ---
      if (i === j) {
        proximityScores[i][j] = 0.7;
      } else if (dist === 1) {
        proximityScores[i][j] = 2.4;
        if (
          (ti.posTag === 'noun' && tj.posTag === 'adj') ||
          (ti.posTag === 'adj' && tj.posTag === 'noun') ||
          (ti.posTag === 'det' && tj.posTag === 'noun')
        ) {
          proximityScores[i][j] += 1.3;
        }
      } else if (dist === 2) {
        proximityScores[i][j] = 1.1;
        if (ti.posTag === 'noun' && tj.posTag === 'adj') {
          proximityScores[i][j] += 0.9;
        }
      } else {
        proximityScores[i][j] = -1.6 - Math.min(dist * 0.25, 2.0);
      }

      // --- HEAD 1: GRAMMAR & SUBJECT-VERB ---
      if (i === j) {
        grammarScores[i][j] = 0.2;
      } else {
        let g = -1.2;
        if (ti.posTag === 'verb' && (tj.posTag === 'noun' || tj.posTag === 'pronoun')) {
          g = j < i ? 2.6 - Math.min(dist * 0.14, 1.0) : 2.1 - Math.min(dist * 0.14, 1.0);
        } else if (ti.posTag === 'noun' && tj.posTag === 'verb') {
          g = 2.4 - Math.min(dist * 0.15, 1.0);
        } else if (ti.posTag === 'adj' && tj.posTag === 'noun' && dist <= 3) {
          g = 2.2;
        } else if (ti.posTag === 'prep' && tj.posTag === 'noun' && j > i && dist <= 3) {
          g = 2.4;
        } else if (ti.posTag === 'conj' && (tj.posTag === 'verb' || tj.posTag === 'noun')) {
          g = 1.4 - Math.min(dist * 0.1, 0.8);
        } else if (dist === 1) {
          g = 0.5;
        }
        grammarScores[i][j] = g;
      }

      // --- HEAD 2: PRONOUN / SEMANTIC REFERENCE ---
      if (i === j) {
        pronounScores[i][j] = 0.35;
      } else {
        // Cosine similarity between 8D semantic vectors
        let dot = 0;
        let magI = 0;
        let magJ = 0;
        for (let d = 0; d < 8; d++) {
          dot += ti.vector8D[d] * tj.vector8D[d];
          magI += ti.vector8D[d] * ti.vector8D[d];
          magJ += tj.vector8D[d] * tj.vector8D[d];
        }
        const cos = dot / (Math.sqrt(magI * magJ) + 1e-6);

        let p = cos * 1.6 - 0.5;

        // Pronouns search backward for candidate nouns
        if (ti.posTag === 'pronoun' && tj.posTag === 'noun' && j < i) {
          p += 2.6;
          if (
            (ti.clean === 'it' && tj.cluster === 'object') ||
            ((ti.clean === 'he' || ti.clean === 'she' || ti.clean === 'her' || ti.clean === 'his') &&
              (tj.cluster === 'entity' || tj.cluster === 'royalty')) ||
            ((ti.clean === 'they' || ti.clean === 'their') &&
              (tj.cluster === 'entity' || tj.cluster === 'royalty'))
          ) {
            p += 1.4;
          }
        }
        // Nouns attending to same-cluster context words
        if (ti.posTag === 'noun' && tj.cluster === ti.cluster && i !== j) {
          p += 1.35;
        }
        pronounScores[i][j] = p;
      }
    }
  }

  // --- Curated Linguistic Precision Boosts for Iconic Puzzles ---
  const findIdx = (word: string, occ = 1): number => {
    let seen = 0;
    for (let i = 0; i < cleans.length; i++) {
      if (cleans[i] === word) {
        seen++;
        if (seen === occ) return i;
      }
    }
    return -1;
  };

  // 1) Winograd Trophy/Suitcase puzzle
  const idxTrophy = findIdx('trophy');
  const idxSuitcase = findIdx('suitcase');
  const idxIt = findIdx('it');
  const idxBig = findIdx('big');
  const idxFit = findIdx('fit');
  const idxGolden = findIdx('golden');
  if (idxTrophy >= 0 && idxIt >= 0) {
    pronounScores[idxIt][idxTrophy] = 5.4;
    if (idxBig >= 0) pronounScores[idxIt][idxBig] = 4.25;
    if (idxSuitcase >= 0) pronounScores[idxIt][idxSuitcase] = 3.2;
    if (idxFit >= 0) {
      grammarScores[idxFit][idxTrophy] = 4.6;
      if (idxSuitcase >= 0) grammarScores[idxFit][idxSuitcase] = 3.7;
      grammarScores[idxTrophy][idxFit] = 4.3;
    }
    if (idxGolden >= 0) {
      proximityScores[idxTrophy][idxGolden] = 4.8;
      proximityScores[idxGolden][idxTrophy] = 4.9;
    }
  }

  // 2) Dual-meaning "bank" puzzle
  const idxBank1 = findIdx('bank', 1);
  const idxBank2 = findIdx('bank', 2);
  const idxRiver = findIdx('river');
  const idxCity = findIdx('city');
  const idxSat = findIdx('sat');
  const idxWalking = findIdx('walking');
  if (idxBank1 >= 0 && idxRiver >= 0) {
    pronounScores[idxBank1][idxRiver] = 5.5;
    if (idxSat >= 0) pronounScores[idxBank1][idxSat] = 3.9;
    if (idxCity >= 0) pronounScores[idxBank1][idxCity] = -2.0;
    if (idxBank2 >= 0) pronounScores[idxBank1][idxBank2] = 0.8;
  }
  if (idxBank2 >= 0 && idxCity >= 0) {
    pronounScores[idxBank2][idxCity] = 5.5;
    if (idxWalking >= 0) pronounScores[idxBank2][idxWalking] = 3.8;
    if (idxRiver >= 0) pronounScores[idxBank2][idxRiver] = -2.0;
    if (idxBank1 >= 0) pronounScores[idxBank2][idxBank1] = 0.8;
  }

  // 3) Royal clusters & plural pronoun "their"
  const idxKing = findIdx('king');
  const idxQueen = findIdx('queen');
  const idxTheir = findIdx('their');
  const idxRode = findIdx('rode');
  const idxHorse = findIdx('horse');
  const idxCastle = findIdx('castle');
  if (idxTheir >= 0 && idxKing >= 0 && idxQueen >= 0) {
    pronounScores[idxTheir][idxKing] = 4.7;
    pronounScores[idxTheir][idxQueen] = 4.85;
    if (idxHorse >= 0) pronounScores[idxTheir][idxHorse] = 3.4;
    if (idxRode >= 0) {
      grammarScores[idxRode][idxKing] = 4.2;
      grammarScores[idxRode][idxQueen] = 4.2;
      if (idxHorse >= 0) grammarScores[idxRode][idxHorse] = 4.5;
      if (idxCastle >= 0) grammarScores[idxRode][idxCastle] = 3.6;
    }
  }

  // 4) Cause & Effect storm puzzle
  const idxStorm = findIdx('storm');
  const idxClouds = findIdx('clouds');
  const idxGathered = findIdx('gathered');
  const idxHikers = findIdx('hikers');
  const idxHurried = findIdx('hurried');
  const idxCamp = findIdx('camp');
  if (idxHurried >= 0 && idxHikers >= 0) {
    grammarScores[idxHurried][idxHikers] = 4.9;
    if (idxCamp >= 0) grammarScores[idxHurried][idxCamp] = 4.1;
    if (idxStorm >= 0) grammarScores[idxHurried][idxStorm] = 3.7;
    if (idxClouds >= 0) pronounScores[idxHurried][idxClouds] = 4.2;
    if (idxStorm >= 0) pronounScores[idxHurried][idxStorm] = 4.7;
    if (idxGathered >= 0 && idxClouds >= 0) {
      grammarScores[idxGathered][idxClouds] = 4.8;
      if (idxStorm >= 0) grammarScores[idxGathered][idxStorm] = 4.1;
    }
  }

  return {
    grammar: grammarScores.map(softmaxRow),
    pronoun: pronounScores.map(softmaxRow),
    proximity: proximityScores.map(softmaxRow),
  };
}

export function analyzeSentence(
  rawSentence: string,
  preset?: BrainPreset
): SentenceAnalysis {
  const pieces = tokenizeText(rawSentence);
  const safePieces =
    pieces.length > 0
      ? pieces
      : tokenizeText(BRAIN_PRESETS[0].sentence);

  // Track cluster occupancy to prevent overlapping nodes in 3D space
  const clusterCounts: Record<SemanticClusterId, number> = {
    royalty: 0,
    nature: 0,
    entity: 0,
    action: 0,
    modifier: 0,
    object: 0,
    grammar: 0,
  };

  // Track duplicate words (like both "bank" tokens!) to place them slightly apart with distinct context offsets
  const wordSeenCount: Record<string, number> = {};

  const tokens: TokenAnalysis[] = safePieces.map((piece, index) => {
    const clean = piece.text.toLowerCase().replace(/^##/, '');
    wordSeenCount[clean] = (wordSeenCount[clean] ?? 0) + 1;
    const occurrence = wordSeenCount[clean];

    const lex = LEXICON[clean] ?? inferUnknownLexicon(clean);
    const clusterMeta = SEMANTIC_CLUSTERS[lex.cluster];
    const slot = clusterCounts[lex.cluster]++;

    // Deterministic spread around cluster center so tokens never collide
    const angle = slot * 2.15 + occurrence * 0.7;
    const radius = 0.55 + (slot % 3) * 0.35;
    let x = clusterMeta.center[0] + lex.offset[0] * 0.65 + Math.cos(angle) * radius;
    let y = clusterMeta.center[1] + lex.offset[1] * 0.65 + Math.sin(angle * 0.8) * 0.45;
    let z = clusterMeta.center[2] + lex.offset[2] * 0.65 + Math.sin(angle) * radius;

    // Slight contextual shift for dual-meaning "bank" #2 toward city/finance
    let keyBadge = lex.keyBadge;
    if (clean === 'bank') {
      if (occurrence === 1) {
        x = -2.6;
        y = 1.65;
        z = -0.8;
        keyBadge = 'Shoreline · River Edge';
      } else {
        x = 0.6;
        y = 0.9;
        z = -2.1;
        keyBadge = 'Building · Finance';
      }
    }

    const tokenId = 1024 + (deterministicHash(piece.text.toLowerCase()) % 48900);
    const intents = describeQueryIntent({ clean, posTag: lex.pos });

    return {
      index,
      text: piece.text,
      clean,
      tokenId,
      isSubword: piece.isSubword,
      posTag: lex.pos,
      cluster: lex.cluster,
      embedding3D: [Number(x.toFixed(2)), Number(y.toFixed(2)), Number(z.toFixed(2))],
      vector8D: [...lex.vec],
      positionalEncoding: computePositionalEncoding(index, 8),
      queryIntent: intents.standard,
      queryIntentEli12: intents.eli12,
      keyBadge,
    };
  });

  const attention = buildAttentionMatrices(tokens);

  // Pick a smart default focus token
  let defaultFocusIndex = Math.min(Math.floor(tokens.length / 2), tokens.length - 1);
  if (preset) {
    let seen = 0;
    const targetOcc = preset.defaultFocusOccurrence ?? 1;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].clean === preset.defaultFocusWord.toLowerCase()) {
        seen++;
        if (seen === targetOcc) {
          defaultFocusIndex = i;
          break;
        }
      }
    }
  } else {
    // Prefer a pronoun, verb, or longest content noun in custom sentences
    const pronounIdx = tokens.findIndex((t) => t.posTag === 'pronoun');
    const verbIdx = tokens.findIndex((t) => t.posTag === 'verb');
    if (pronounIdx >= 0) defaultFocusIndex = pronounIdx;
    else if (verbIdx >= 0) defaultFocusIndex = verbIdx;
  }

  return {
    id: preset?.id ?? `custom-${deterministicHash(rawSentence)}`,
    sentence: rawSentence.trim(),
    tokens,
    attention,
    defaultFocusIndex,
    defaultHead: preset?.defaultHead ?? 'grammar',
    insightStandard:
      preset?.insightStandard ??
      'Click any token to see how each Attention Head routes information across your custom sentence in parallel.',
    insightEli12:
      preset?.insightEli12 ??
      'Tap any word to see which clues it shines its glowing laser beams onto!',
  };
}

/**
 * Computes combined weights for the selected head (or averaged across all 3 heads)
 * for a given query token index.
 */
export function getAttentionWeightsForToken(
  analysis: SentenceAnalysis,
  queryIndex: number,
  head: AttentionHeadId
): number[] {
  const safeIdx = Math.max(0, Math.min(queryIndex, analysis.tokens.length - 1));
  if (head !== 'all') {
    return analysis.attention[head][safeIdx] ?? [];
  }
  const g = analysis.attention.grammar[safeIdx] ?? [];
  const p = analysis.attention.pronoun[safeIdx] ?? [];
  const x = analysis.attention.proximity[safeIdx] ?? [];
  return g.map((_, i) => Number(((g[i] + p[i] + x[i]) / 3).toFixed(4)));
}
