import { describe, expect, it } from 'vitest';
import {
  firstInvalid,
  invalidSummary,
  resolveTitle,
  touchedFields,
  validate,
  type FormInput,
} from '../validate';

const ok: FormInput = {
  category: 11,
  rootChosen: true,
  title: 'Течёт кран',
  categoryName: 'Сантехника',
  description: 'Капает вторую неделю',
  location: 3,
};

describe('проверка формы', () => {
  it('заполненная форма без ошибок', () => {
    expect(validate(ok)).toEqual({});
  });

  it('пустая форма даёт ошибки категории, помещения и описания, но не темы', () => {
    const errors = validate({
      ...ok,
      category: null,
      rootChosen: false,
      title: '',
      description: ' ',
      location: null,
    });
    expect(Object.keys(errors)).toEqual(['category', 'location', 'description']);
    expect(errors.category).toBe('Выберите, что случилось');
  });

  it('выбранный раздел без подкатегории просит уточнить', () => {
    expect(validate({ ...ok, category: null, rootChosen: true }).category).toMatch(/Уточните/);
  });

  it('пустая тема берётся из категории и проверяется как есть', () => {
    expect(validate({ ...ok, title: '  ' })).toEqual({});
    expect(validate({ ...ok, title: '', categoryName: 'ИТ' }).title).toMatch(/не короче 5/);
  });

  it('введённая короткая тема — ошибка даже без категории', () => {
    expect(validate({ ...ok, category: null, title: 'кран' }).title).toBeDefined();
  });
});

describe('вспомогательные', () => {
  it('тема по умолчанию — название категории', () => {
    expect(resolveTitle('  ', 'Сантехника')).toBe('Сантехника');
    expect(resolveTitle(' Течёт ', 'Сантехника')).toBe('Течёт');
  });

  it('фокус — на первом по порядку поле с ошибкой', () => {
    expect(firstInvalid({ description: 'a', location: 'b' })).toBe('location');
    expect(firstInvalid({})).toBeNull();
  });

  it('сводка склоняет «поле»', () => {
    expect(invalidSummary({ title: 'a' })).toBe('Проверьте форму: 1 поле с ошибкой');
    expect(invalidSummary({ title: 'a', location: 'b' })).toBe('Проверьте форму: 2 поля с ошибкой');
    expect(
      invalidSummary({ title: 'a', location: 'b', category: 'c', description: 'd', detail: 'e' }),
    ).toContain('5 полей');
  });
});

describe('правка поля', () => {
  it('сбрасывает ошибки только тех полей, которых коснулась', () => {
    expect(touchedFields({ root: 1, cat: null })).toEqual(['category']);
    expect(touchedFields({ b: 'B', f: null, loc: null })).toEqual(['location']);
    expect(touchedFields({ desc: 'а', prio: 'low' })).toEqual(['description']);
  });
});
