/* sla: [response, resolution] in hours */
export const PRIORITY = {
  low: { l: 'Low', sla: [8, 72], lvl: 1 },
  normal: { l: 'Normal', sla: [4, 24], lvl: 2 },
  high: { l: 'High', sla: [2, 8], lvl: 3 },
  critical: { l: 'Critical', sla: [1, 4], lvl: 4 },
} as const satisfies Record<string, { l: string; sla: readonly [number, number]; lvl: number }>;

export type Priority = keyof typeof PRIORITY;
