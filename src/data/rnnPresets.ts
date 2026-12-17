export interface RnnRaceScenario {
  id: string;
  label: string;
  subtitle: string;
  words: string[];
  sourceIndex: number; // The early referent word (e.g., "trophy")
  targetIndex: number; // The distant pronoun/reference (e.g., "it")
  secondaryLinks: Array<{ index: number; weight: number; reason: string }>;
  decayRate: number; // Per-step exponential memory retention factor (e.g., 0.76)
  takeawayStandard: {
    idle: string;
    midway: string;
    complete: string;
  };
  takeawayEli12: {
    idle: string;
    midway: string;
    complete: string;
  };
}

export const RNN_SCENARIOS: RnnRaceScenario[] = [
  {
    id: 'trophy',
    label: 'Winograd Trophy Puzzle',
    subtitle: '10-word gap between "trophy" and "it"',
    words: [
      'The',
      'golden',
      'trophy',
      "didn't",
      'fit',
      'inside',
      'the',
      'tiny',
      'brown',
      'suitcase',
      'because',
      'it',
      'was',
      'too',
      'big',
    ],
    sourceIndex: 2, // "trophy"
    targetIndex: 11, // "it"
    secondaryLinks: [
      { index: 9, weight: 0.24, reason: 'Competes with "suitcase" as alternate noun' },
      { index: 14, weight: 0.42, reason: '"big" disambiguates why it didn\'t fit' },
      { index: 1, weight: 0.22, reason: 'Modifier describing the trophy' },
    ],
    decayRate: 0.75,
    takeawayStandard: {
      idle: 'Hit Play Race to compare how a sequential RNN vs. a parallel Transformer resolves what "it" refers to across 10 words.',
      midway:
        'Watch the RNN squeeze "trophy" through every intermediate word—its rolling hidden-state memory decays exponentially at each hop.',
      complete:
        'Transformer linked "it" → "trophy" in 1 parallel step with zero decay, while the RNN needed 15 sequential steps and retained under 8% of the original signal.',
    },
    takeawayEli12: {
      idle: 'Press Play Race! Can the old one-word-at-a-time reader still remember "trophy" by the time it finally reaches "it"?',
      midway:
        'Oh no—every time the slow RNN reads another word, its memory of "trophy" fades away like a game of telephone!',
      complete:
        'The Transformer read every word at once and shot a glowing shortcut beam straight from "it" to "trophy"—no forgotten words, no waiting!',
    },
  },
  {
    id: 'astronaut',
    label: 'Long-Range Mars Story',
    subtitle: '12-word gap between "astronaut" and "her"',
    words: [
      'The',
      'curious',
      'astronaut',
      'who',
      'spent',
      'six',
      'months',
      'orbiting',
      'Mars',
      'finally',
      'wrote',
      'about',
      'her',
      'bold',
      'journey',
    ],
    sourceIndex: 2, // "astronaut"
    targetIndex: 12, // "her"
    secondaryLinks: [
      { index: 14, weight: 0.38, reason: 'Possessed object ("her journey")' },
      { index: 10, weight: 0.3, reason: 'Verb linking back to the author' },
      { index: 8, weight: 0.2, reason: 'Setting context ("Mars")' },
    ],
    decayRate: 0.77,
    takeawayStandard: {
      idle: 'Press Play Race to watch how distance breaks sequential memory when connecting "her" back to "astronaut".',
      midway:
        'Each new phrase ("spent six months orbiting Mars") overwrites the RNN’s single fixed-size memory vector, diluting "astronaut".',
      complete:
        'Self-Attention bridges 10+ tokens in O(1) path length: "her" connects straight to "astronaut" at full signal strength.',
    },
    takeawayEli12: {
      idle: 'Hit Play Race to see who figures out whose journey "her" belongs to across a super long sentence!',
      midway:
        'As the RNN plods through "six months orbiting Mars", its sticky-note memory of "astronaut" is almost erased.',
      complete:
        'The Transformer spots all 15 words in a single flash and locks "her" directly onto "astronaut" with 100% clarity!',
    },
  },
];

/**
 * Computes how much of the source word's signal survives in the RNN hidden state
 * at a given continuous progress index `rnnPos` (0 .. words.length - 1).
 */
export function computeRnnMemoryRetention(
  scenario: RnnRaceScenario,
  rnnPos: number
): number {
  if (rnnPos < scenario.sourceIndex) {
    return 0; // Haven't read the source word yet
  }
  const stepsPastSource = rnnPos - scenario.sourceIndex;
  return Math.max(0.04, Math.pow(scenario.decayRate, stepsPastSource));
}
