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
  title: 'Leaking tap',
  categoryName: 'Plumbing',
  description: 'Has been dripping for two weeks',
  location: 3,
};

describe('form validation', () => {
  it('a filled form has no errors', () => {
    expect(validate(ok)).toEqual({});
  });

  it('an empty form gives category, room and description errors, but no subject error', () => {
    const errors = validate({
      ...ok,
      category: null,
      rootChosen: false,
      title: '',
      description: ' ',
      location: null,
    });
    expect(Object.keys(errors)).toEqual(['category', 'location', 'description']);
    expect(errors.category).toBe('Select what happened');
  });

  it('a chosen section without a subcategory asks to narrow it down', () => {
    expect(validate({ ...ok, category: null, rootChosen: true }).category).toMatch(/exactly/);
  });

  it('an empty subject is taken from the category and checked as is', () => {
    expect(validate({ ...ok, title: '  ' })).toEqual({});
    expect(validate({ ...ok, title: '', categoryName: 'IT' }).title).toMatch(/at least 5/);
  });

  it('a short typed subject is an error even without a category', () => {
    expect(validate({ ...ok, category: null, title: 'tap' }).title).toBeDefined();
  });
});

describe('helpers', () => {
  it('the default subject is the category name', () => {
    expect(resolveTitle('  ', 'Plumbing')).toBe('Plumbing');
    expect(resolveTitle(' Leak ', 'Plumbing')).toBe('Leak');
  });

  it('focus goes to the first field with an error in order', () => {
    expect(firstInvalid({ description: 'a', location: 'b' })).toBe('location');
    expect(firstInvalid({})).toBeNull();
  });

  it('the summary pluralizes “field”', () => {
    expect(invalidSummary({ title: 'a' })).toBe('Check the form: 1 field has an error');
    expect(invalidSummary({ title: 'a', location: 'b' })).toBe(
      'Check the form: 2 fields have errors',
    );
    expect(
      invalidSummary({ title: 'a', location: 'b', category: 'c', description: 'd', detail: 'e' }),
    ).toContain('5 fields');
  });
});

describe('editing a field', () => {
  it('clears errors only for the fields it touched', () => {
    expect(touchedFields({ root: 1, cat: null })).toEqual(['category']);
    expect(touchedFields({ b: 'B', f: null, loc: null })).toEqual(['location']);
    expect(touchedFields({ desc: 'a', prio: 'low' })).toEqual(['description']);
  });
});
