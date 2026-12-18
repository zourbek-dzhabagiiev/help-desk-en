/* sla: [реакция, выполнение] в часах — как в бэкенде */
export const PRIORITY = {
  low: { l: 'Низкий', sla: [8, 72], lvl: 1 },
  normal: { l: 'Обычный', sla: [4, 24], lvl: 2 },
  high: { l: 'Высокий', sla: [2, 8], lvl: 3 },
  critical: { l: 'Критический', sla: [1, 4], lvl: 4 },
} as const satisfies Record<string, { l: string; sla: readonly [number, number]; lvl: number }>;

export type Priority = keyof typeof PRIORITY;
