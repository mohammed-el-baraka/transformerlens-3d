export interface CandidateLogit {
  token: string;
  logit: number;
  vibe: 'safe' | 'creative' | 'wild';
  nextNodeId?: string;
}

export interface GenerationNode {
  id: string;
  candidates: CandidateLogit[];
}

export interface GenerationPrompt {
  id: string;
  title: string;
  starterTokens: string[];
  rootNodeId: string;
}

export interface ComputedCandidate {
  token: string;
  logit: number;
  vibe: 'safe' | 'creative' | 'wild';
  rawProb: number; // Post-temperature softmax probability (0..1)
  renormProb: number; // Probability after Top-p filtering (0 if excluded)
  cumulativeProb: number; // Cumulative probability in descending order
  inNucleus: boolean; // True if kept by Top-p
  rank: number; // 0 = highest
  nextNodeId?: string;
}

export const GENERATION_PROMPTS: GenerationPrompt[] = [
  {
    id: 'robot',
    title: 'The Ancient Door',
    starterTokens: ['The', 'robot', 'opened', 'the', 'ancient', 'door', 'and', 'saw', 'a'],
    rootNodeId: 'robot_0',
  },
  {
    id: 'wizard',
    title: 'The Quiet Library',
    starterTokens: ['In', 'the', 'quiet', 'library,', 'the', 'wizard', 'whispered', 'a'],
    rootNodeId: 'wizard_0',
  },
  {
    id: 'trophy',
    title: 'The Golden Trophy',
    starterTokens: ['The', 'golden', 'trophy', "didn't", 'fit', 'inside', 'because', 'it', 'was'],
    rootNodeId: 'trophy_0',
  },
  {
    id: 'mars',
    title: 'Discovery on Mars',
    starterTokens: ['Scientists', 'on', 'Mars', 'discovered', 'a', 'glowing', 'crystal', 'that'],
    rootNodeId: 'mars_0',
  },
];

const NODES: Record<string, GenerationNode> = {
  // --- SCENARIO 1: ROBOT ---
  robot_0: {
    id: 'robot_0',
    candidates: [
      { token: 'glowing', logit: 5.4, vibe: 'safe', nextNodeId: 'robot_adj' },
      { token: 'massive', logit: 4.5, vibe: 'safe', nextNodeId: 'robot_adj' },
      { token: 'hidden', logit: 4.1, vibe: 'safe', nextNodeId: 'robot_adj' },
      { token: 'floating', logit: 3.5, vibe: 'creative', nextNodeId: 'robot_adj' },
      { token: 'crystal', logit: 3.1, vibe: 'creative', nextNodeId: 'robot_noun_after' },
      { token: 'sleeping', logit: 2.5, vibe: 'creative', nextNodeId: 'robot_creature' },
      { token: 'dancing', logit: 1.6, vibe: 'wild', nextNodeId: 'robot_creature' },
      { token: 'pancake', logit: 0.7, vibe: 'wild', nextNodeId: 'robot_end_verb' },
    ],
  },
  robot_adj: {
    id: 'robot_adj',
    candidates: [
      { token: 'portal', logit: 5.2, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'garden', logit: 4.6, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'library', logit: 4.0, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'compass', logit: 3.4, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'starship', logit: 3.0, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'dragon', logit: 2.6, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'symphony', logit: 1.7, vibe: 'wild', nextNodeId: 'robot_end_verb' },
      { token: 'penguin', logit: 0.9, vibe: 'wild', nextNodeId: 'robot_end_verb' },
    ],
  },
  robot_noun_after: {
    id: 'robot_noun_after',
    candidates: [
      { token: 'chamber', logit: 5.3, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'sphere', logit: 4.5, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'throne', logit: 3.9, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'map', logit: 3.4, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'forest', logit: 2.9, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'labyrinth', logit: 2.5, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'telescope', logit: 1.8, vibe: 'wild', nextNodeId: 'robot_end_verb' },
      { token: 'espresso', logit: 0.6, vibe: 'wild', nextNodeId: 'robot_end_verb' },
    ],
  },
  robot_creature: {
    id: 'robot_creature',
    candidates: [
      { token: 'dragon', logit: 5.1, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'guardian', logit: 4.5, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'fox', logit: 3.8, vibe: 'safe', nextNodeId: 'robot_end_verb' },
      { token: 'owl', logit: 3.4, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'phoenix', logit: 3.0, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'automaton', logit: 2.4, vibe: 'creative', nextNodeId: 'robot_end_verb' },
      { token: 'octopus', logit: 1.5, vibe: 'wild', nextNodeId: 'robot_end_verb' },
      { token: 'cactus', logit: 0.8, vibe: 'wild', nextNodeId: 'robot_end_verb' },
    ],
  },
  robot_end_verb: {
    id: 'robot_end_verb',
    candidates: [
      { token: 'humming', logit: 5.1, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'shimmering', logit: 4.6, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'waiting', logit: 4.1, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'pulsing', logit: 3.5, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'whispering', logit: 3.0, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'spinning', logit: 2.5, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'giggling', logit: 1.6, vibe: 'wild', nextNodeId: 'adv_tail' },
      { token: 'beatboxing', logit: 0.7, vibe: 'wild', nextNodeId: 'adv_tail' },
    ],
  },

  // --- SCENARIO 2: WIZARD ---
  wizard_0: {
    id: 'wizard_0',
    candidates: [
      { token: 'secret', logit: 5.3, vibe: 'safe', nextNodeId: 'wizard_noun' },
      { token: 'forgotten', logit: 4.6, vibe: 'safe', nextNodeId: 'wizard_noun' },
      { token: 'gentle', logit: 3.9, vibe: 'safe', nextNodeId: 'wizard_noun' },
      { token: 'forbidden', logit: 3.5, vibe: 'creative', nextNodeId: 'wizard_noun' },
      { token: 'luminous', logit: 2.9, vibe: 'creative', nextNodeId: 'wizard_noun' },
      { token: 'chaotic', logit: 2.3, vibe: 'creative', nextNodeId: 'wizard_noun' },
      { token: 'hilarious', logit: 1.5, vibe: 'wild', nextNodeId: 'wizard_noun' },
      { token: 'crunchy', logit: 0.6, vibe: 'wild', nextNodeId: 'wizard_noun' },
    ],
  },
  wizard_noun: {
    id: 'wizard_noun',
    candidates: [
      { token: 'spell', logit: 5.4, vibe: 'safe', nextNodeId: 'wizard_rel' },
      { token: 'riddle', logit: 4.4, vibe: 'safe', nextNodeId: 'wizard_rel' },
      { token: 'prophecy', logit: 4.0, vibe: 'safe', nextNodeId: 'wizard_rel' },
      { token: 'melody', logit: 3.3, vibe: 'creative', nextNodeId: 'wizard_rel' },
      { token: 'equation', logit: 2.8, vibe: 'creative', nextNodeId: 'wizard_rel' },
      { token: 'promise', logit: 2.4, vibe: 'creative', nextNodeId: 'wizard_rel' },
      { token: 'recipe', logit: 1.6, vibe: 'wild', nextNodeId: 'wizard_rel' },
      { token: 'password', logit: 0.9, vibe: 'wild', nextNodeId: 'wizard_rel' },
    ],
  },
  wizard_rel: {
    id: 'wizard_rel',
    candidates: [
      { token: 'that', logit: 5.2, vibe: 'safe', nextNodeId: 'mars_verb' },
      { token: 'and', logit: 4.4, vibe: 'safe', nextNodeId: 'story_then' },
      { token: 'while', logit: 3.7, vibe: 'safe', nextNodeId: 'story_while' },
      { token: 'until', logit: 3.2, vibe: 'creative', nextNodeId: 'story_while' },
      { token: 'before', logit: 2.8, vibe: 'creative', nextNodeId: 'story_while' },
      { token: 'across', logit: 2.2, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'toward', logit: 1.6, vibe: 'wild', nextNodeId: 'place_prep' },
      { token: 'despite', logit: 0.8, vibe: 'wild', nextNodeId: 'place_prep' },
    ],
  },

  // --- SCENARIO 3: TROPHY ---
  trophy_0: {
    id: 'trophy_0',
    candidates: [
      { token: 'too', logit: 5.5, vibe: 'safe', nextNodeId: 'trophy_size' },
      { token: 'far', logit: 4.3, vibe: 'safe', nextNodeId: 'trophy_comp' },
      { token: 'simply', logit: 3.8, vibe: 'safe', nextNodeId: 'trophy_size' },
      { token: 'way', logit: 3.3, vibe: 'creative', nextNodeId: 'trophy_size' },
      { token: 'unexpectedly', logit: 2.7, vibe: 'creative', nextNodeId: 'trophy_size' },
      { token: 'absurdly', logit: 2.2, vibe: 'creative', nextNodeId: 'trophy_size' },
      { token: 'magically', logit: 1.5, vibe: 'wild', nextNodeId: 'trophy_size' },
      { token: 'suspiciously', logit: 0.9, vibe: 'wild', nextNodeId: 'trophy_size' },
    ],
  },
  trophy_comp: {
    id: 'trophy_comp',
    candidates: [
      { token: 'too', logit: 5.4, vibe: 'safe', nextNodeId: 'trophy_size' },
      { token: 'more', logit: 4.2, vibe: 'safe', nextNodeId: 'trophy_size' },
      { token: 'heavier', logit: 3.6, vibe: 'safe', nextNodeId: 'trophy_end' },
      { token: 'wider', logit: 3.2, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'taller', logit: 2.8, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'shinier', logit: 2.1, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'prouder', logit: 1.4, vibe: 'wild', nextNodeId: 'trophy_end' },
      { token: 'louder', logit: 0.6, vibe: 'wild', nextNodeId: 'trophy_end' },
    ],
  },
  trophy_size: {
    id: 'trophy_size',
    candidates: [
      { token: 'big', logit: 5.4, vibe: 'safe', nextNodeId: 'trophy_end' },
      { token: 'tall', logit: 4.6, vibe: 'safe', nextNodeId: 'trophy_end' },
      { token: 'wide', logit: 4.1, vibe: 'safe', nextNodeId: 'trophy_end' },
      { token: 'heavy', logit: 3.6, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'ornate', logit: 2.9, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'precious', logit: 2.4, vibe: 'creative', nextNodeId: 'trophy_end' },
      { token: 'dramatic', logit: 1.5, vibe: 'wild', nextNodeId: 'trophy_end' },
      { token: 'wiggly', logit: 0.6, vibe: 'wild', nextNodeId: 'trophy_end' },
    ],
  },
  trophy_end: {
    id: 'trophy_end',
    candidates: [
      { token: 'for', logit: 5.2, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'and', logit: 4.4, vibe: 'safe', nextNodeId: 'story_then' },
      { token: 'so', logit: 3.9, vibe: 'safe', nextNodeId: 'story_while' },
      { token: 'even', logit: 3.1, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'to', logit: 2.7, vibe: 'creative', nextNodeId: 'action_inf' },
      { token: 'despite', logit: 2.1, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'unless', logit: 1.4, vibe: 'wild', nextNodeId: 'story_while' },
      { token: 'forever.', logit: 0.7, vibe: 'wild', nextNodeId: 'restart_pool' },
    ],
  },

  // --- SCENARIO 4: MARS ---
  mars_0: {
    id: 'mars_0',
    candidates: [
      { token: 'pulsed', logit: 5.2, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'stored', logit: 4.6, vibe: 'safe', nextNodeId: 'mars_obj' },
      { token: 'emitted', logit: 4.2, vibe: 'safe', nextNodeId: 'mars_obj' },
      { token: 'whispered', logit: 3.4, vibe: 'creative', nextNodeId: 'mars_obj' },
      { token: 'bent', logit: 2.9, vibe: 'creative', nextNodeId: 'mars_obj' },
      { token: 'remembered', logit: 2.4, vibe: 'creative', nextNodeId: 'mars_obj' },
      { token: 'sang', logit: 1.6, vibe: 'wild', nextNodeId: 'mars_obj' },
      { token: 'ordered', logit: 0.7, vibe: 'wild', nextNodeId: 'mars_obj' },
    ],
  },
  mars_verb: {
    id: 'mars_verb',
    candidates: [
      { token: 'awakened', logit: 5.2, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'illuminated', logit: 4.6, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'unlocked', logit: 4.0, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'reshaped', logit: 3.3, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'echoed', logit: 2.8, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'charmed', logit: 2.3, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'tickled', logit: 1.4, vibe: 'wild', nextNodeId: 'place_prep' },
      { token: 'teleported', logit: 0.9, vibe: 'wild', nextNodeId: 'place_prep' },
    ],
  },
  mars_obj: {
    id: 'mars_obj',
    candidates: [
      { token: 'ancient', logit: 5.1, vibe: 'safe', nextNodeId: 'mars_obj_noun' },
      { token: 'pure', logit: 4.5, vibe: 'safe', nextNodeId: 'mars_obj_noun' },
      { token: 'faint', logit: 4.0, vibe: 'safe', nextNodeId: 'mars_obj_noun' },
      { token: 'harmonic', logit: 3.4, vibe: 'creative', nextNodeId: 'mars_obj_noun' },
      { token: 'quantum', logit: 2.9, vibe: 'creative', nextNodeId: 'mars_obj_noun' },
      { token: 'liquid', logit: 2.4, vibe: 'creative', nextNodeId: 'mars_obj_noun' },
      { token: 'jazz', logit: 1.4, vibe: 'wild', nextNodeId: 'mars_obj_noun' },
      { token: 'pizza', logit: 0.6, vibe: 'wild', nextNodeId: 'mars_obj_noun' },
    ],
  },
  mars_obj_noun: {
    id: 'mars_obj_noun',
    candidates: [
      { token: 'light', logit: 5.3, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'signals', logit: 4.7, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'energy', logit: 4.2, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'memories', logit: 3.5, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'starlight', logit: 3.0, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'patterns', logit: 2.5, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'riddles', logit: 1.7, vibe: 'wild', nextNodeId: 'adv_tail' },
      { token: 'bubbles', logit: 0.8, vibe: 'wild', nextNodeId: 'adv_tail' },
    ],
  },

  // --- SHARED CONTINUATION BRANCHES ---
  adv_tail: {
    id: 'adv_tail',
    candidates: [
      { token: 'softly', logit: 5.1, vibe: 'safe', nextNodeId: 'place_prep_in' },
      { token: 'brightly', logit: 4.6, vibe: 'safe', nextNodeId: 'place_prep_in' },
      { token: 'quietly', logit: 4.0, vibe: 'safe', nextNodeId: 'place_prep_in' },
      { token: 'rhythmically', logit: 3.3, vibe: 'creative', nextNodeId: 'place_prep_in' },
      { token: 'endlessly', logit: 2.8, vibe: 'creative', nextNodeId: 'place_prep_in' },
      { token: 'eerily', logit: 2.3, vibe: 'creative', nextNodeId: 'place_prep_in' },
      { token: 'boldly', logit: 1.6, vibe: 'wild', nextNodeId: 'place_prep_in' },
      { token: 'sideways', logit: 0.8, vibe: 'wild', nextNodeId: 'place_prep_in' },
    ],
  },
  place_prep_in: {
    id: 'place_prep_in',
    candidates: [
      { token: 'in', logit: 5.3, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'beneath', logit: 4.5, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'across', logit: 4.0, vibe: 'safe', nextNodeId: 'place_prep' },
      { token: 'beyond', logit: 3.4, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'through', logit: 2.9, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'above', logit: 2.4, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'inside', logit: 1.7, vibe: 'wild', nextNodeId: 'place_prep' },
      { token: 'around', logit: 1.0, vibe: 'wild', nextNodeId: 'place_prep' },
    ],
  },
  place_prep: {
    id: 'place_prep',
    candidates: [
      { token: 'the', logit: 5.5, vibe: 'safe', nextNodeId: 'final_setting' },
      { token: 'every', logit: 4.3, vibe: 'safe', nextNodeId: 'final_setting' },
      { token: 'a', logit: 3.9, vibe: 'safe', nextNodeId: 'final_setting' },
      { token: 'midnight', logit: 3.2, vibe: 'creative', nextNodeId: 'final_noun' },
      { token: 'distant', logit: 2.8, vibe: 'creative', nextNodeId: 'final_noun' },
      { token: 'hidden', logit: 2.3, vibe: 'creative', nextNodeId: 'final_noun' },
      { token: 'neon', logit: 1.5, vibe: 'wild', nextNodeId: 'final_noun' },
      { token: 'velvet', logit: 0.9, vibe: 'wild', nextNodeId: 'final_noun' },
    ],
  },
  final_setting: {
    id: 'final_setting',
    candidates: [
      { token: 'silence', logit: 5.1, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'shadows', logit: 4.6, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'darkness', logit: 4.1, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'horizon', logit: 3.5, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'cosmos', logit: 3.0, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'vault', logit: 2.4, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'disco', logit: 1.4, vibe: 'wild', nextNodeId: 'restart_pool' },
      { token: 'teapot', logit: 0.6, vibe: 'wild', nextNodeId: 'restart_pool' },
    ],
  },
  final_noun: {
    id: 'final_noun',
    candidates: [
      { token: 'stars', logit: 5.2, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'hallway', logit: 4.5, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'skies', logit: 4.0, vibe: 'safe', nextNodeId: 'restart_pool' },
      { token: 'galaxies', logit: 3.4, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'dreams', logit: 2.9, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'canyons', logit: 2.3, vibe: 'creative', nextNodeId: 'restart_pool' },
      { token: 'waffles', logit: 1.2, vibe: 'wild', nextNodeId: 'restart_pool' },
      { token: 'banjos', logit: 0.6, vibe: 'wild', nextNodeId: 'restart_pool' },
    ],
  },
  story_then: {
    id: 'story_then',
    candidates: [
      { token: 'sparkled', logit: 5.1, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'shifted', logit: 4.5, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'glowed', logit: 4.0, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'vanished', logit: 3.4, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'levitated', logit: 2.8, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'hummed', logit: 2.3, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'sneezed', logit: 1.4, vibe: 'wild', nextNodeId: 'adv_tail' },
      { token: 'moonwalked', logit: 0.7, vibe: 'wild', nextNodeId: 'adv_tail' },
    ],
  },
  story_while: {
    id: 'story_while',
    candidates: [
      { token: 'the', logit: 5.3, vibe: 'safe', nextNodeId: 'robot_adj' },
      { token: 'every', logit: 4.4, vibe: 'safe', nextNodeId: 'robot_adj' },
      { token: 'time', logit: 3.9, vibe: 'safe', nextNodeId: 'story_then' },
      { token: 'gravity', logit: 3.3, vibe: 'creative', nextNodeId: 'story_then' },
      { token: 'starlight', logit: 2.8, vibe: 'creative', nextNodeId: 'story_then' },
      { token: 'shadows', logit: 2.4, vibe: 'creative', nextNodeId: 'story_then' },
      { token: 'music', logit: 1.6, vibe: 'wild', nextNodeId: 'story_then' },
      { token: 'confetti', logit: 0.8, vibe: 'wild', nextNodeId: 'story_then' },
    ],
  },
  action_inf: {
    id: 'action_inf',
    candidates: [
      { token: 'close', logit: 5.2, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'carry', logit: 4.5, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'hide', logit: 3.9, vibe: 'safe', nextNodeId: 'adv_tail' },
      { token: 'pack', logit: 3.4, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'shrink', logit: 2.8, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'orbit', logit: 2.2, vibe: 'creative', nextNodeId: 'adv_tail' },
      { token: 'juggle', logit: 1.4, vibe: 'wild', nextNodeId: 'adv_tail' },
      { token: 'serenade', logit: 0.7, vibe: 'wild', nextNodeId: 'adv_tail' },
    ],
  },
  restart_pool: {
    id: 'restart_pool',
    candidates: [
      { token: 'until', logit: 5.1, vibe: 'safe', nextNodeId: 'story_while' },
      { token: 'while', logit: 4.5, vibe: 'safe', nextNodeId: 'story_while' },
      { token: 'and', logit: 4.1, vibe: 'safe', nextNodeId: 'story_then' },
      { token: 'before', logit: 3.3, vibe: 'creative', nextNodeId: 'story_while' },
      { token: 'beyond', logit: 2.8, vibe: 'creative', nextNodeId: 'place_prep' },
      { token: 'as', logit: 2.3, vibe: 'creative', nextNodeId: 'story_while' },
      { token: 'forever', logit: 1.6, vibe: 'wild', nextNodeId: 'adv_tail' },
      { token: 'suddenly', logit: 1.0, vibe: 'wild', nextNodeId: 'story_then' },
    ],
  },
};

export function getGenerationNode(nodeId: string): GenerationNode {
  return NODES[nodeId] ?? NODES.restart_pool;
}

/**
 * Exact Temperature-scaled Softmax + Top-p (Nucleus) filtering.
 * Returns candidates sorted descending by probability, along with entropy.
 */
export function computeSamplingDistribution(
  nodeId: string,
  temperature: number,
  topP: number
): {
  candidates: ComputedCandidate[];
  nucleusCount: number;
  entropyBits: number;
} {
  const node = getGenerationNode(nodeId);
  const safeTemp = Math.max(0.08, Math.min(2.2, temperature));
  const safeTopP = Math.max(0.05, Math.min(1.0, topP));

  // Scale logits by temperature and stabilize with max subtraction
  const scaled = node.candidates.map((c) => c.logit / safeTemp);
  const maxScaled = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxScaled));
  const sumExp = exps.reduce((acc, v) => acc + v, 0) || 1;

  const sorted = node.candidates
    .map((c, idx) => ({
      ...c,
      rawProb: exps[idx] / sumExp,
    }))
    .sort((a, b) => b.rawProb - a.rawProb);

  // Nucleus selection: keep tokens until cumulative probability reaches topP
  // (always keep at least rank 0).
  let cum = 0;
  let cutoffReached = false;
  const withNucleus = sorted.map((item, rank) => {
    const prevCum = cum;
    cum += item.rawProb;
    const inNucleus = rank === 0 || !cutoffReached;
    if (cum >= safeTopP - 1e-6) {
      cutoffReached = true;
    }
    return {
      ...item,
      rank,
      cumulativeProb: Math.min(1, cum),
      prevCum,
      inNucleus,
    };
  });

  const activeSum =
    withNucleus.reduce((acc, c) => acc + (c.inNucleus ? c.rawProb : 0), 0) || 1;

  const candidates: ComputedCandidate[] = withNucleus.map((c) => ({
    token: c.token,
    logit: c.logit,
    vibe: c.vibe,
    rawProb: c.rawProb,
    renormProb: c.inNucleus ? c.rawProb / activeSum : 0,
    cumulativeProb: c.cumulativeProb,
    inNucleus: c.inNucleus,
    rank: c.rank,
    nextNodeId: c.nextNodeId,
  }));

  const nucleusCount = candidates.filter((c) => c.inNucleus).length;

  // Shannon entropy of active distribution (in bits)
  let entropyBits = 0;
  for (const c of candidates) {
    if (c.renormProb > 1e-9) {
      entropyBits -= c.renormProb * Math.log2(c.renormProb);
    }
  }

  return {
    candidates,
    nucleusCount,
    entropyBits: Number(entropyBits.toFixed(2)),
  };
}

export function sampleFromCandidates(candidates: ComputedCandidate[]): ComputedCandidate {
  const active = candidates.filter((c) => c.inNucleus && c.renormProb > 0);
  if (active.length === 0) return candidates[0];

  const r = Math.random();
  let acc = 0;
  for (const c of active) {
    acc += c.renormProb;
    if (r <= acc) return c;
  }
  return active[active.length - 1];
}
