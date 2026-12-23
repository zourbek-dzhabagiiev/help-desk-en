export const COUNT_DURATION = 750;

const MIN_TARGET = 2;
const MAX_TARGET = 9999;

const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

/* A number worth counting up to: an integer from 2 to 9999. Percentages, fractions and “—” show as is */
export function countTarget(value: number | string): number | null {
  const text = String(value).trim();
  if (!/^\d{1,4}$/.test(text)) return null;
  const target = Number(text);
  return target >= MIN_TARGET && target <= MAX_TARGET ? target : null;
}

export function countValue(target: number, elapsed: number, duration = COUNT_DURATION): number {
  const progress = Math.min(1, Math.max(0, elapsed / duration));
  return Math.round(target * easeOutCubic(progress));
}
