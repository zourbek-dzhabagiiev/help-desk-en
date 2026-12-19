export const COUNT_DURATION = 750;

const MIN_TARGET = 2;
const MAX_TARGET = 9999;

const easeOutCubic = (progress: number): number => 1 - (1 - progress) ** 3;

/* Число, до которого стоит «добегать»: целое от 2 до 9999. Проценты, дроби и «—» показываем как есть */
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
