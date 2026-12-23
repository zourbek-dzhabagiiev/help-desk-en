export const ZONES = {
  cluster: { l: 'Computer cluster', i: 'monitor' },
  game: { l: 'Game room', i: 'gamepad-2' },
  kitchen: { l: 'Kitchen', i: 'coffee' },
  meeting: { l: 'Meeting room', i: 'message-square' },
  wc: { l: 'Restroom', i: 'bath' },
  tech: { l: 'Utility', i: 'wrench' },
} as const;

export const BUILDINGS = { A: 'Building A', B: 'Building B' } as const;

export type Zone = keyof typeof ZONES;
export type Building = keyof typeof BUILDINGS;
