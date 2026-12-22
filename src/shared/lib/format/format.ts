import { MS } from '@/shared/config/limits';

const pad = (n: number): string => String(n).padStart(2, '0');

const startOfDay = (d: number | string | Date): Date => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const dayDiff = (iso: string): number =>
  Math.round((startOfDay(iso).getTime() - startOfDay(Date.now()).getTime()) / MS.day);

export const hm = (iso: string): string => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const dateShort = (iso: string): string =>
  new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
    .format(new Date(iso))
    .replace('.', '');

const DAY_WORD: Record<number, string> = { 0: 'сегодня', [-1]: 'вчера', 1: 'завтра' };

export function when(iso: string): string {
  return `${DAY_WORD[dayDiff(iso)] ?? dateShort(iso)}, ${hm(iso)}`;
}

export function ago(iso: string): string {
  const m = Math.round((Date.now() - Date.parse(iso)) / MS.minute);
  if (m < 1) return 'только что';
  if (m < 60) return `${m} мин назад`;
  if (m < 24 * 60) return `${Math.floor(m / 60)} ч назад`;
  return when(iso);
}

export function formatDuration(ms: number): string {
  const m = Math.max(1, Math.round(Math.abs(ms) / MS.minute));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  const mm = m % 60;
  if (d) return `${d} д ${h} ч`;
  if (h) return `${h} ч${mm ? ` ${mm} мин` : ''}`;
  return `${mm} мин`;
}

/* Русское склонение: one — 1, few — 2–4, many — 5–20 и остальные; 11–14 всегда many */
export const plural = (n: number, one: string, few: string, many: string): string => {
  const t = n % 10;
  const h = n % 100;
  if (t === 1 && h !== 11) return one;
  return t >= 2 && t <= 4 && (h < 12 || h > 14) ? few : many;
};

export const initials = (name: string | null | undefined): string =>
  String(name || '?')
    .split(/\s+/)
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export const firstName = (u: { name?: string } | null | undefined): string =>
  String(u?.name || '').split(' ')[0] ?? '';

export const formatFileSize = (bytes: number): string =>
  bytes > 1e6
    ? `${(bytes / 1e6).toFixed(1).replace('.', ',')} МБ`
    : `${Math.max(1, Math.round(bytes / 1e3))} КБ`;
