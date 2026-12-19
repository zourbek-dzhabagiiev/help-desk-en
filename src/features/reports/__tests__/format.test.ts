import { describe, expect, it } from 'vitest';
import { decimalText, percentText } from '../format';

describe('числа отчёта', () => {
  it('процент с запятой и пробелом перед знаком', () => {
    expect(percentText(87.5)).toBe('87,5 %');
    expect(percentText(100)).toBe('100 %');
  });

  it('нет данных — тире', () => {
    expect(percentText(null)).toBe('—');
    expect(decimalText(null)).toBe('—');
  });

  it('десятичное округляется до десятых', () => {
    expect(decimalText(4.26)).toBe('4,3');
    expect(decimalText(3)).toBe('3');
  });
});
