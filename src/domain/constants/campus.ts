export const ZONES = {
  cluster: { l: 'Учебный кластер', i: 'monitor' },
  game: { l: 'Игровая', i: 'gamepad-2' },
  kitchen: { l: 'Кухня', i: 'coffee' },
  meeting: { l: 'Переговорная', i: 'message-square' },
  wc: { l: 'Санузел', i: 'bath' },
  tech: { l: 'Техническое', i: 'wrench' },
} as const;

export const BUILDINGS = { A: 'Корпус А', B: 'Корпус Б' } as const;

export type Zone = keyof typeof ZONES;
export type Building = keyof typeof BUILDINGS;
