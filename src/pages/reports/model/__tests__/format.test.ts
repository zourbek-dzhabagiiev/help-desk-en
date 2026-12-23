import { describe, expect, it } from 'vitest';
import { decimalText, percentText } from '../format';

describe('report numbers', () => {
  it('percent without a space before the sign', () => {
    expect(percentText(87.5)).toBe('87.5%');
    expect(percentText(100)).toBe('100%');
  });

  it('no data is a dash', () => {
    expect(percentText(null)).toBe('—');
    expect(decimalText(null)).toBe('—');
  });

  it('a decimal is rounded to tenths', () => {
    expect(decimalText(4.26)).toBe('4.3');
    expect(decimalText(3)).toBe('3');
  });
});
