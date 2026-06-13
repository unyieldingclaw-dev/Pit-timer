export const COLORS = [
  '#FF6B1A',
  '#FF3B3B',
  '#FFB800',
  '#4CAF7D',
  '#5B9BD5',
  '#C47FD4',
] as const;

export const SOUNDS = ['Beeps', 'Bell', 'Boxing Bell', 'Chime', 'Ping'] as const;

export const HOURS = Array.from({ length: 24 }, (_, i) => i);
export const MINUTES = Array.from({ length: 60 }, (_, i) => i);
export const SECONDS = Array.from({ length: 60 }, (_, i) => i);

export const RESET_OPTS = [
  { label: 'Off', val: 0 },
  { label: '1 min', val: 1 },
  { label: '5 min', val: 5 },
  { label: '10 min', val: 10 },
];
