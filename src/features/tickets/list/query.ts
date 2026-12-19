import { BUILDINGS } from '@/domain/constants/campus';
import { PRIORITY, type Priority } from '@/domain/constants/priority';

export const SORT_KEYS = ['due', 'new', 'old'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const PAGE_SIZE = 20;

/* Состояние списка целиком живёт в адресе: `#/tickets?view=…&prio=…&page=2` */
export interface ListQuery {
  view: string;
  q: string;
  prio: Priority | '';
  cat: string;
  bld: keyof typeof BUILDINGS | '';
  asg: string;
  sort: SortKey;
  page: number;
}

export type FilterKey = 'prio' | 'cat' | 'bld' | 'asg';
export const FILTER_KEYS: readonly FilterKey[] = ['prio', 'cat', 'bld', 'asg'];

const oneOf = <T extends string>(value: string, allowed: readonly T[]): T | '' =>
  allowed.find(a => a === value) ?? '';

export function parseListQuery(params: URLSearchParams): ListQuery {
  const get = (name: string) => params.get(name) ?? '';
  const page = Number.parseInt(get('page'), 10);
  return {
    view: get('view'),
    q: get('q').trim(),
    prio: oneOf(get('prio'), Object.keys(PRIORITY) as Priority[]),
    cat: get('cat'),
    bld: oneOf(get('bld'), Object.keys(BUILDINGS) as (keyof typeof BUILDINGS)[]),
    asg: get('asg'),
    sort: oneOf(get('sort'), SORT_KEYS) || 'due',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

export const activeFilterCount = (q: ListQuery): number => FILTER_KEYS.filter(k => q[k]).length;

export const hasFilters = (q: ListQuery): boolean => Boolean(q.q) || activeFilterCount(q) > 0;

/* Пустое значение убирает параметр из адреса, чтобы ссылки оставались короткими */
export function patchParams(
  params: URLSearchParams,
  patch: Readonly<Record<string, string>>,
): URLSearchParams {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(patch)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next;
}
