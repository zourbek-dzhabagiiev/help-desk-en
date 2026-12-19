import { describe, expect, it } from 'vitest';
import { PRIORITY } from '@/domain/constants/priority';
import { priorityBars } from '../priority-bars';

describe('столбики срочности', () => {
  it('всегда четыре, растут слева направо и стоят на одной линии', () => {
    const bars = priorityBars(2);
    expect(bars.map(b => b.height)).toEqual([3, 6, 9, 12]);
    expect(bars.every(b => b.y + b.height === 12)).toBe(true);
  });
  it('ярко горит столько столбиков, каков уровень', () => {
    for (const { lvl } of Object.values(PRIORITY)) {
      expect(priorityBars(lvl).filter(b => b.lit)).toHaveLength(lvl);
    }
  });
});
