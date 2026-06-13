import { SimplePreset, StagedPreset } from '../types';

export const SIMPLE_PRESETS: SimplePreset[] = [
  { name: 'Burger', zone: 'Center', duration: 240, repeat: 2 },
  { name: 'Steak', zone: 'Left', duration: 180, repeat: 2 },
  { name: 'Chicken', zone: 'Right', duration: 420, repeat: 2 },
  { name: 'Hot Dog', zone: 'Center', duration: 120, repeat: 4 },
];

export const STAGED_PRESETS: StagedPreset[] = [
  {
    name: '3-2-1 Ribs',
    stages: [
      { name: 'Smoke unwrapped', instruction: 'Smoke at 225°F', duration: 180 * 60 },
      { name: 'Wrap in foil', instruction: 'Butter & brown sugar, wrap tight', duration: 120 * 60 },
      { name: 'Unwrap & sauce', instruction: 'Brush sauce, crisp up', duration: 60 * 60 },
    ],
  },
  {
    name: '2-2-1 Baby Backs',
    stages: [
      { name: 'Smoke unwrapped', instruction: 'Smoke at 225°F', duration: 120 * 60 },
      { name: 'Wrap in foil', instruction: 'Butter & honey, wrap', duration: 120 * 60 },
      { name: 'Unwrap & sauce', instruction: 'Glaze & finish', duration: 60 * 60 },
    ],
  },
  {
    name: 'Pulled Pork',
    stages: [
      { name: 'Smoke', instruction: '225°F until 165°F internal', duration: 240 * 60 },
      { name: 'Texas Crutch', instruction: 'Wrap in butcher paper', duration: 180 * 60 },
      { name: 'Rest', instruction: 'Towel in cooler', duration: 60 * 60 },
    ],
  },
];
