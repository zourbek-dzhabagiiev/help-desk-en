import { describe, expect, it } from 'vitest';
import { activeFilterCount, hasFilters, parseListQuery, patchParams } from '../query';

const parse = (s: string) => parseListQuery(new URLSearchParams(s));

describe('разбор адреса списка', () => {
  it('пустой адрес даёт значения по умолчанию', () => {
    expect(parse('')).toEqual({
      view: '',
      q: '',
      prio: '',
      cat: '',
      bld: '',
      asg: '',
      sort: 'due',
      page: 1,
    });
  });
  it('читает все параметры', () => {
    const q = parse('view=overdue&q=%20кран%20&prio=high&cat=3&bld=B&asg=none&sort=old&page=4');
    expect(q).toMatchObject({
      view: 'overdue',
      q: 'кран',
      prio: 'high',
      cat: '3',
      bld: 'B',
      asg: 'none',
      sort: 'old',
      page: 4,
    });
  });
  it('неизвестные приоритет, корпус и порядок отбрасываются', () => {
    expect(parse('prio=urgent&bld=Z&sort=random')).toMatchObject({
      prio: '',
      bld: '',
      sort: 'due',
    });
  });
  it('страница: мусор и неположительные числа дают первую', () => {
    expect(parse('page=abc').page).toBe(1);
    expect(parse('page=0').page).toBe(1);
    expect(parse('page=-2').page).toBe(1);
  });
});

describe('счётчик и признак фильтров', () => {
  it('поиск не входит в счётчик, но считается фильтром', () => {
    const q = parse('q=кран&prio=high');
    expect(activeFilterCount(q)).toBe(1);
    expect(hasFilters(q)).toBe(true);
    expect(hasFilters(parse('view=all&sort=new'))).toBe(false);
  });
});

describe('изменение параметров', () => {
  it('пустое значение убирает параметр, остальные сохраняются', () => {
    const next = patchParams(new URLSearchParams('view=all&prio=high&page=3'), {
      prio: '',
      bld: 'A',
      page: '',
    });
    expect(next.toString()).toBe('view=all&bld=A');
  });
});
