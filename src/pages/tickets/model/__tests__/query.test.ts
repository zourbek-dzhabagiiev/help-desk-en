import { describe, expect, it } from 'vitest';
import { activeFilterCount, hasFilters, parseListQuery, patchParams } from '../query';

const parse = (s: string) => parseListQuery(new URLSearchParams(s));

describe('parsing the list URL', () => {
  it('an empty URL gives the defaults', () => {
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
  it('reads every parameter', () => {
    const q = parse('view=overdue&q=%20tap%20&prio=high&cat=3&bld=B&asg=none&sort=old&page=4');
    expect(q).toMatchObject({
      view: 'overdue',
      q: 'tap',
      prio: 'high',
      cat: '3',
      bld: 'B',
      asg: 'none',
      sort: 'old',
      page: 4,
    });
  });
  it('unknown priority, building and sort are dropped', () => {
    expect(parse('prio=urgent&bld=Z&sort=random')).toMatchObject({
      prio: '',
      bld: '',
      sort: 'due',
    });
  });
  it('page: junk and non-positive numbers give the first one', () => {
    expect(parse('page=abc').page).toBe(1);
    expect(parse('page=0').page).toBe(1);
    expect(parse('page=-2').page).toBe(1);
  });
});

describe('filter counter and flag', () => {
  it('search is not counted, but is considered a filter', () => {
    const q = parse('q=tap&prio=high');
    expect(activeFilterCount(q)).toBe(1);
    expect(hasFilters(q)).toBe(true);
    expect(hasFilters(parse('view=all&sort=new'))).toBe(false);
  });
});

describe('changing parameters', () => {
  it('an empty value removes the parameter, the rest are kept', () => {
    const next = patchParams(new URLSearchParams('view=all&prio=high&page=3'), {
      prio: '',
      bld: 'A',
      page: '',
    });
    expect(next.toString()).toBe('view=all&bld=A');
  });
});
