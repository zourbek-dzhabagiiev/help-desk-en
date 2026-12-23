import { describe, expect, it } from 'vitest';
import { COUNT_DURATION, countTarget, countValue } from '../count';
import { flipStep, rememberBox, takeBox } from '../flip';
import { canAnimate, canTransition, isStill, type MotionEnv } from '../policy';
import { revealRadius } from '../reveal';
import { changesScreen } from '../screen-change';

const env = (patch: Partial<MotionEnv> = {}): MotionEnv => ({
  still: false,
  hidden: false,
  supportsViewTransitions: true,
  ...patch,
});

describe('deciding whether to animate', () => {
  it('animations off and “reduce motion” stop movement', () => {
    expect(isStill('on', false)).toBe(false);
    expect(isStill('off', false)).toBe(true);
    expect(isStill('on', true)).toBe(true);
  });
  it('no animation in a hidden tab or with animations off', () => {
    expect(canAnimate(env())).toBe(true);
    expect(canAnimate(env({ still: true }))).toBe(false);
    expect(canAnimate(env({ hidden: true }))).toBe(false);
  });
  it('a transition also needs browser support', () => {
    expect(canTransition(env())).toBe(true);
    expect(canTransition(env({ supportsViewTransitions: false }))).toBe(false);
    expect(canTransition(env({ still: true }))).toBe(false);
  });
});

describe('counter', () => {
  it('counts only integers from 2 to 9999', () => {
    expect(countTarget(12)).toBe(12);
    expect(countTarget('45')).toBe(45);
    expect(countTarget(1)).toBeNull();
    expect(countTarget(0)).toBeNull();
    expect(countTarget('85%')).toBeNull();
    expect(countTarget('1,5')).toBeNull();
    expect(countTarget(12345)).toBeNull();
  });
  it('starts at zero, slows down and lands exactly on the value', () => {
    expect(countValue(100, 0)).toBe(0);
    expect(countValue(100, COUNT_DURATION / 2)).toBe(88);
    expect(countValue(100, COUNT_DURATION)).toBe(100);
    expect(countValue(100, COUNT_DURATION * 3)).toBe(100);
    expect(countValue(100, -50)).toBe(0);
  });
});

describe('flow (FLIP)', () => {
  const box = (left: number, top: number, width = 100, height = 40) => ({
    left,
    top,
    width,
    height,
  });
  it('returns shift and scale from the new place to the old one', () => {
    expect(flipStep(box(0, 0), box(0, 50))).toEqual({ dx: 0, dy: -50, sx: 1, sy: 1 });
    expect(flipStep(box(0, 0, 200), box(0, 0, 100))).toEqual({ dx: 0, dy: 0, sx: 2, sy: 1 });
  });
  it('skips an invisible shift and empty sizes', () => {
    expect(flipStep(box(0, 0), box(0.4, 0.4))).toBeNull();
    expect(flipStep(box(0, 0, 0), box(10, 10))).toBeNull();
    expect(flipStep(box(0, 0), box(10, 10, 0))).toBeNull();
  });
  it('the old position is handed out once', () => {
    const was = box(5, 5);
    rememberBox('pill', was);
    expect(takeBox('pill')).toBe(was);
    expect(takeBox('pill')).toBeUndefined();
  });
});

describe('theme reveal circle', () => {
  it('reaches the farthest corner', () => {
    expect(revealRadius({ x: 0, y: 0 }, 300, 400)).toBe(500);
    expect(revealRadius({ x: 300, y: 400 }, 300, 400)).toBe(500);
    expect(revealRadius({ x: 150, y: 200 }, 300, 400)).toBe(250);
  });
});

describe('which navigations are animated', () => {
  it('a screen change is, a tab or filter change in the address isn’t', () => {
    expect(changesScreen('/tickets', '/map')).toBe(true);
    expect(changesScreen('/tickets', { pathname: '/t/5' })).toBe(true);
    expect(changesScreen('/map', '/map?b=B')).toBe(false);
    expect(changesScreen('/map', '?b=B')).toBe(false);
    expect(changesScreen('/tickets', { search: '?q=1' })).toBe(false);
  });
});
