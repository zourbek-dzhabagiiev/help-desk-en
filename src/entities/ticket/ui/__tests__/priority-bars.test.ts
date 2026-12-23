import { describe, expect, it } from 'vitest';
import { PRIORITY } from '@/shared/config';
import { priorityBars } from '../priority-bars';

describe('priority bars', () => {
  it('there are always four, growing left to right on one baseline', () => {
    const bars = priorityBars(2);
    expect(bars.map(b => b.height)).toEqual([3, 6, 9, 12]);
    expect(bars.every(b => b.y + b.height === 12)).toBe(true);
  });
  it('as many bars are lit as the level', () => {
    for (const { lvl } of Object.values(PRIORITY)) {
      expect(priorityBars(lvl).filter(b => b.lit)).toHaveLength(lvl);
    }
  });
});
