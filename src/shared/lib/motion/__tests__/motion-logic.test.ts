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

describe('решение «анимировать ли»', () => {
  it('выключенные анимации и «уменьшить движение» гасят движение', () => {
    expect(isStill('on', false)).toBe(false);
    expect(isStill('off', false)).toBe(true);
    expect(isStill('on', true)).toBe(true);
  });
  it('в скрытой вкладке и при выключенных анимациях не анимируем', () => {
    expect(canAnimate(env())).toBe(true);
    expect(canAnimate(env({ still: true }))).toBe(false);
    expect(canAnimate(env({ hidden: true }))).toBe(false);
  });
  it('плавный переход нужен ещё и поддержка браузера', () => {
    expect(canTransition(env())).toBe(true);
    expect(canTransition(env({ supportsViewTransitions: false }))).toBe(false);
    expect(canTransition(env({ still: true }))).toBe(false);
  });
});

describe('счётчик', () => {
  it('считает только целые от 2 до 9999', () => {
    expect(countTarget(12)).toBe(12);
    expect(countTarget('45')).toBe(45);
    expect(countTarget(1)).toBeNull();
    expect(countTarget(0)).toBeNull();
    expect(countTarget('85%')).toBeNull();
    expect(countTarget('1,5')).toBeNull();
    expect(countTarget(12345)).toBeNull();
  });
  it('начинает с нуля, замедляется и приходит ровно к значению', () => {
    expect(countValue(100, 0)).toBe(0);
    expect(countValue(100, COUNT_DURATION / 2)).toBe(88);
    expect(countValue(100, COUNT_DURATION)).toBe(100);
    expect(countValue(100, COUNT_DURATION * 3)).toBe(100);
    expect(countValue(100, -50)).toBe(0);
  });
});

describe('перетекание (FLIP)', () => {
  const box = (left: number, top: number, width = 100, height = 40) => ({
    left,
    top,
    width,
    height,
  });
  it('возвращает сдвиг и масштаб от нового места к старому', () => {
    expect(flipStep(box(0, 0), box(0, 50))).toEqual({ dx: 0, dy: -50, sx: 1, sy: 1 });
    expect(flipStep(box(0, 0, 200), box(0, 0, 100))).toEqual({ dx: 0, dy: 0, sx: 2, sy: 1 });
  });
  it('пропускает незаметный сдвиг и пустые размеры', () => {
    expect(flipStep(box(0, 0), box(0.4, 0.4))).toBeNull();
    expect(flipStep(box(0, 0, 0), box(10, 10))).toBeNull();
    expect(flipStep(box(0, 0), box(10, 10, 0))).toBeNull();
  });
  it('старое положение выдаётся один раз', () => {
    const was = box(5, 5);
    rememberBox('pill', was);
    expect(takeBox('pill')).toBe(was);
    expect(takeBox('pill')).toBeUndefined();
  });
});

describe('круг смены темы', () => {
  it('доходит до самого дальнего угла', () => {
    expect(revealRadius({ x: 0, y: 0 }, 300, 400)).toBe(500);
    expect(revealRadius({ x: 300, y: 400 }, 300, 400)).toBe(500);
    expect(revealRadius({ x: 150, y: 200 }, 300, 400)).toBe(250);
  });
});

describe('какие переходы плавные', () => {
  it('смена экрана — да, смена вкладки или фильтра в адресе — нет', () => {
    expect(changesScreen('/tickets', '/map')).toBe(true);
    expect(changesScreen('/tickets', { pathname: '/t/5' })).toBe(true);
    expect(changesScreen('/map', '/map?b=B')).toBe(false);
    expect(changesScreen('/map', '?b=B')).toBe(false);
    expect(changesScreen('/tickets', { search: '?q=1' })).toBe(false);
  });
});
