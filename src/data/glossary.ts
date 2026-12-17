export type GlossaryKey =
  | 'rnn'
  | 'hidden-state'
  | 'token'
  | 'positional-encoding'
  | 'embedding'
  | 'attention'
  | 'qkv'
  | 'attention-head'
  | 'logits'
  | 'softmax'
  | 'temperature'
  | 'top-p';

export interface GlossaryEntry {
  key: GlossaryKey;
  term: string;
  shortTag: string;
  accent: 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose';
  standard: string;
  eli12: string;
  formula?: string;
}

export const GLOSSARY: Record<GlossaryKey, GlossaryEntry> = {
  rnn: {
    key: 'rnn',
    term: 'RNN / LSTM',
    shortTag: 'Sequential Reader',
    accent: 'rose',
    standard:
      'Recurrent Neural Networks process language one word at a time, compressing everything seen so far into a single rolling hidden-state vector. Long gaps cause early context to fade.',
    eli12:
      'Like reading a book through a tiny keyhole one word at a time and trying to memorize the whole page in one tiny sticky note. By the end, the first words get smudged out!',
  },
  'hidden-state': {
    key: 'hidden-state',
    term: 'Hidden State',
    shortTag: 'Rolling Memory',
    accent: 'rose',
    standard:
      'A fixed-size memory vector passed from step t-1 to step t inside an RNN. Every new word overwrites part of it, creating an information bottleneck.',
    eli12:
      'A single backpack that can only hold so much. Every time you pick up a new word, older words fall out the bottom.',
  },
  token: {
    key: 'token',
    term: 'Token',
    shortTag: 'Language Atom',
    accent: 'cyan',
    standard:
      'The atomic text units (words, subwords, or punctuation) a model reads and predicts. Each unique token maps to an integer ID in the vocabulary.',
    eli12:
      'LEGO bricks of language. Common words are one brick, while longer words snap together from smaller pieces—each brick has its own ID number.',
  },
  'positional-encoding': {
    key: 'positional-encoding',
    term: 'Positional Encoding',
    shortTag: 'Order Fingerprint',
    accent: 'violet',
    standard:
      'Unique sine and cosine wave patterns added to each token vector so a parallel Transformer still knows exact word order and distance.',
    eli12:
      'A musical rhythm tag stamped on each word—slot #1 gets one beat, slot #2 gets another—so "dog bites man" never gets mixed up with "man bites dog".',
    formula: 'PE(pos, 2i) = sin(pos / 10000^(2i/d))',
  },
  embedding: {
    key: 'embedding',
    term: 'Embedding',
    shortTag: 'Meaning Coordinates',
    accent: 'emerald',
    standard:
      'A dense numeric vector placing each token in a high-dimensional geometry where semantically related concepts naturally cluster together.',
    eli12:
      'A 3D GPS address for meaning! Words with similar vibes—like king, queen, and castle—live in the same neighborhood on the meaning map.',
  },
  attention: {
    key: 'attention',
    term: 'Self-Attention',
    shortTag: 'Direct Context Links',
    accent: 'cyan',
    standard:
      'A parallel mechanism allowing every token to directly compare itself against every other token and blend relevant context—regardless of distance.',
    eli12:
      'Smart glowing laser pointers! Every word looks across the whole sentence at once and shines its brightest beams on the exact clues that explain what it means.',
    formula: 'Attn(Q,K,V) = softmax(Q·Kᵀ / √d) · V',
  },
  qkv: {
    key: 'qkv',
    term: 'Query / Key / Value',
    shortTag: 'Search → Match → Mix',
    accent: 'amber',
    standard:
      'Each token creates three projections: a Query (what context it seeks), a Key (what identity it advertises), and a Value (the meaning it shares when matched).',
    eli12:
      'Query is a question you shout ("Who am I referring to?"), Key is every word’s name tag ("I am a big golden trophy!"), and Value is the helpful info passed back.',
  },
  'attention-head': {
    key: 'attention-head',
    term: 'Attention Head',
    shortTag: 'Specialist Lens',
    accent: 'violet',
    standard:
      'Transformers run multiple independent attention heads in parallel—letting one head track grammar, another resolve pronouns, and another capture nearby modifiers.',
    eli12:
      'Like having a team of detectives reading the same sentence together: one tracks grammar, one hunts pronoun clues, and one checks neighboring words.',
  },
  logits: {
    key: 'logits',
    term: 'Logits',
    shortTag: 'Raw Scores',
    accent: 'cyan',
    standard:
      'Unnormalized raw preference scores the neural network outputs for every candidate token in its vocabulary before converting them into probabilities.',
    eli12:
      'Raw points the AI awards to every possible next word before turning those points into percentages that add up to 100%.',
  },
  softmax: {
    key: 'softmax',
    term: 'Softmax',
    shortTag: 'Scores → %',
    accent: 'emerald',
    standard:
      'An exponential normalization function that turns arbitrary logit scores into clean positive probabilities summing to 100%.',
    eli12:
      'A fairness converter that turns raw points into slices of a 100% pie—big scores get big slices, small scores get tiny slivers.',
    formula: 'P(i) = exp(zᵢ / T) / Σ exp(zⱼ / T)',
  },
  temperature: {
    key: 'temperature',
    term: 'Temperature',
    shortTag: 'Creativity Dial',
    accent: 'amber',
    standard:
      'Divides logits before Softmax. Low temperature (<0.5) concentrates probability on the safest top word; high temperature (>1.2) flattens the curve for bolder surprises.',
    eli12:
      'An imagination knob! Turn it icy cold for predictable, textbook answers; turn it fiery hot to let wild, unexpected words win the roll.',
  },
  'top-p': {
    key: 'top-p',
    term: 'Top-p (Nucleus)',
    shortTag: 'Smart Cutoff Ring',
    accent: 'violet',
    standard:
      'Nucleus sampling keeps only the smallest set of highest-probability tokens whose cumulative mass reaches p, trimming away nonsensical long-tail words.',
    eli12:
      'A VIP velvet rope! It invites only the most sensible top words until their combined chances hit your target (like 90%), kicking weird nonsense words out of the party.',
  },
};

export const GLOSSARY_LIST: GlossaryEntry[] = Object.values(GLOSSARY);
