import { describe, expect, it } from 'vitest';
import { rovingIndex } from '../roving';

describe('keyboard navigation between items', () => {
  it('down and up wrap around', () => {
    expect(rovingIndex('ArrowDown', 2, 3, 'vertical')).toBe(0);
    expect(rovingIndex('ArrowUp', 0, 3, 'vertical')).toBe(2);
    expect(rovingIndex('ArrowDown', 0, 3, 'vertical')).toBe(1);
  });
  it('with no item focused, down goes to the first and up to the last', () => {
    expect(rovingIndex('ArrowDown', -1, 4, 'vertical')).toBe(0);
    expect(rovingIndex('ArrowUp', -1, 4, 'vertical')).toBe(3);
  });
  it('Home and End', () => {
    expect(rovingIndex('Home', 2, 5, 'vertical')).toBe(0);
    expect(rovingIndex('End', 2, 5, 'horizontal')).toBe(4);
  });
  it('a horizontal list reacts to left and right but not up and down', () => {
    expect(rovingIndex('ArrowRight', 0, 2, 'horizontal')).toBe(1);
    expect(rovingIndex('ArrowLeft', 0, 2, 'horizontal')).toBe(1);
    expect(rovingIndex('ArrowDown', 0, 2, 'horizontal')).toBeNull();
  });
  it('an empty list and other keys do nothing', () => {
    expect(rovingIndex('ArrowDown', -1, 0, 'vertical')).toBeNull();
    expect(rovingIndex('a', 0, 3, 'vertical')).toBeNull();
  });
});
