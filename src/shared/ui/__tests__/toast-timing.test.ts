import { describe, expect, it } from 'vitest';
import { toastLeaveTime, toastLifetime } from '../toast-timing';

describe('время жизни тоста', () => {
  it('с кнопкой «Отменить» живёт дольше обычного', () => {
    expect(toastLifetime(true)).toBeGreaterThan(toastLifetime(false));
  });
  it('без анимаций уходит сразу', () => {
    expect(toastLeaveTime(true)).toBe(0);
    expect(toastLeaveTime(false)).toBeGreaterThan(0);
  });
});
