import { describe, expect, it } from 'vitest';
import { toastLeaveTime, toastLifetime } from '../toast-timing';

describe('toast lifetime', () => {
  it('lasts longer with an “Undo” button', () => {
    expect(toastLifetime(true)).toBeGreaterThan(toastLifetime(false));
  });
  it('leaves at once without animations', () => {
    expect(toastLeaveTime(true)).toBe(0);
    expect(toastLeaveTime(false)).toBeGreaterThan(0);
  });
});
