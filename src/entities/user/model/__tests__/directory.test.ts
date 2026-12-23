import { describe, expect, it } from 'vitest';
import { findUser, withUserRef, withUserRefs, type UserDirectory } from '../directory';

const empty: UserDirectory = {};

describe('withUserRef', () => {
  it('adds a user', () => {
    const dir = withUserRef(empty, { id: 1, email: 'a@x.example', full_name: 'Anna' });
    expect(findUser(dir, 1)?.name).toBe('Anna');
  });

  it('returns the same object when nothing changes', () => {
    const u = { id: 1, email: 'a@x.example', full_name: 'Anna' };
    const dir = withUserRef(empty, u);
    expect(withUserRef(dir, u)).toBe(dir);
  });

  it('merges new data and keeps previous fields', () => {
    const dir = withUserRef(empty, {
      id: 1,
      email: 'a@x.example',
      full_name: 'Anna',
      phone: '123',
    });
    const next = withUserRef(dir, { id: 1, full_name: 'Anna K.' });
    expect(findUser(next, 1)).toMatchObject({
      name: 'Anna K.',
      email: 'a@x.example',
      phone: '123',
    });
    expect(next).not.toBe(dir);
  });

  it('staff without an id get an id from the role and are marked hidden', () => {
    const dir = withUserRef(empty, { full_name: 'Campus services' });
    expect(findUser(dir, 'role:Campus services')?.hidden).toBe(true);
  });
});

describe('withUserRefs / findUser', () => {
  it('handles several references', () => {
    const dir = withUserRefs(empty, [
      { id: 1, email: 'a' },
      { id: 2, email: 'b' },
    ]);
    expect(Object.keys(dir)).toEqual(['1', '2']);
  });

  it('findUser(null) → undefined', () => {
    expect(findUser(empty, null)).toBeUndefined();
  });
});
