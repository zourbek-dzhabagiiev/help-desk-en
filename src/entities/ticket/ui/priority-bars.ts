const BAR_COUNT = 4;
const BAR_WIDTH = 2.6;
const BAR_STEP = 3.6;
const BAR_UNIT = 3;
const HEIGHT = 12;

export interface PriorityBar {
  x: number;
  y: number;
  height: number;
  /* Bars up to the priority level are bright, the rest are dimmed */
  lit: boolean;
}

export const BAR_SIZE = { width: BAR_WIDTH, viewBox: `0 0 14 ${HEIGHT}` } as const;

export function priorityBars(level: number): PriorityBar[] {
  return Array.from({ length: BAR_COUNT }, (_, k) => {
    const i = k + 1;
    return { x: k * BAR_STEP, y: HEIGHT - i * BAR_UNIT, height: i * BAR_UNIT, lit: i <= level };
  });
}
