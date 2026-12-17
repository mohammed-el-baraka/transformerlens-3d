import type { ActiveModule, BrainStep } from '../scenes/SceneEnvironment';

export interface TourStepConfig {
  selectors: string[];
  module: ActiveModule;
  brainStep?: BrainStep;
  preferredPlacement: 'below' | 'above';
}

export const TOUR_STEPS: TourStepConfig[] = [
  {
    selectors: ['[data-tour="module-tabs"]', '[data-tour="module-tabs-mobile"]'],
    module: 'race',
    preferredPlacement: 'below',
  },
  {
    selectors: ['[data-tour="toolbar-controls"]'],
    module: 'race',
    preferredPlacement: 'below',
  },
  {
    selectors: ['[data-tour="race-mode"]'],
    module: 'race',
    preferredPlacement: 'below',
  },
  {
    selectors: ['[data-tour="race-dock"]'],
    module: 'race',
    preferredPlacement: 'above',
  },
  {
    selectors: ['[data-tour="brain-steps"]'],
    module: 'brain',
    brainStep: 'tokenize',
    preferredPlacement: 'below',
  },
  {
    selectors: ['[data-tour="brain-dock"]'],
    module: 'brain',
    brainStep: 'embed',
    preferredPlacement: 'above',
  },
  {
    selectors: ['[data-tour="brain-attention-controls"]', '[data-tour="brain-dock"]'],
    module: 'brain',
    brainStep: 'attention',
    preferredPlacement: 'above',
  },
  {
    selectors: ['[data-tour="gen-sentence"]'],
    module: 'generate',
    preferredPlacement: 'below',
  },
  {
    selectors: ['[data-tour="gen-sliders"]', '[data-tour="gen-dock"]'],
    module: 'generate',
    preferredPlacement: 'above',
  },
  {
    selectors: ['[data-tour="gen-actions"]', '[data-tour="gen-dock"]'],
    module: 'generate',
    preferredPlacement: 'above',
  },
];
