import { describe, expect, it } from 'vitest';
import { findUser, withUserRef, withUserRefs, type UserDirectory } from '../directory';

const empty: UserDirectory = {};

describe('withUserRef', () => {
  it('добавляет пользователя', () => {
    const dir = withUserRef(empty, { id: 1, email: 'a@x.ru', full_name: 'Анна' });
    expect(findUser(dir, 1)?.name).toBe('Анна');
  });

  it('без изменений возвращает тот же объект', () => {
    const u = { id: 1, email: 'a@x.ru', full_name: 'Анна' };
    const dir = withUserRef(empty, u);
    expect(withUserRef(dir, u)).toBe(dir);
  });

  it('вливает новые данные, сохраняя прежние поля', () => {
    const dir = withUserRef(empty, { id: 1, email: 'a@x.ru', full_name: 'Анна', phone: '123' });
    const next = withUserRef(dir, { id: 1, full_name: 'Анна К.' });
    expect(findUser(next, 1)).toMatchObject({ name: 'Анна К.', email: 'a@x.ru', phone: '123' });
    expect(next).not.toBe(dir);
  });

  it('служба без id получает id по роли и помечается скрытой', () => {
    const dir = withUserRef(empty, { full_name: 'Администрация' });
    expect(findUser(dir, 'role:Администрация')?.hidden).toBe(true);
  });
});

describe('withUserRefs / findUser', () => {
  it('обрабатывает несколько ссылок', () => {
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
