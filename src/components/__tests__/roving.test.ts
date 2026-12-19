import { describe, expect, it } from 'vitest';
import { rovingIndex } from '../roving';

describe('клавиатурная навигация по пунктам', () => {
  it('вниз и вверх замыкаются в кольцо', () => {
    expect(rovingIndex('ArrowDown', 2, 3, 'vertical')).toBe(0);
    expect(rovingIndex('ArrowUp', 0, 3, 'vertical')).toBe(2);
    expect(rovingIndex('ArrowDown', 0, 3, 'vertical')).toBe(1);
  });
  it('если фокус не на пункте, вниз ведёт к первому, вверх — к последнему', () => {
    expect(rovingIndex('ArrowDown', -1, 4, 'vertical')).toBe(0);
    expect(rovingIndex('ArrowUp', -1, 4, 'vertical')).toBe(3);
  });
  it('Home и End', () => {
    expect(rovingIndex('Home', 2, 5, 'vertical')).toBe(0);
    expect(rovingIndex('End', 2, 5, 'horizontal')).toBe(4);
  });
  it('горизонтальный список реагирует на влево и вправо, но не на вверх и вниз', () => {
    expect(rovingIndex('ArrowRight', 0, 2, 'horizontal')).toBe(1);
    expect(rovingIndex('ArrowLeft', 0, 2, 'horizontal')).toBe(1);
    expect(rovingIndex('ArrowDown', 0, 2, 'horizontal')).toBeNull();
  });
  it('пустой список и посторонние клавиши ничего не делают', () => {
    expect(rovingIndex('ArrowDown', -1, 0, 'vertical')).toBeNull();
    expect(rovingIndex('a', 0, 3, 'vertical')).toBeNull();
  });
});
