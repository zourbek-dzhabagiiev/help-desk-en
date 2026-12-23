import { describe, expect, it } from 'vitest';
import {
  AUTH_MESSAGES,
  firstErrorField,
  hasErrors,
  normalizeEmail,
  validateLogin,
  validateRegister,
} from '../validation';

describe('sign-in form validation', () => {
  it('empty email and password', () => {
    expect(validateLogin({ email: '  ', password: '' })).toEqual({
      email: AUTH_MESSAGES.emailEmpty,
      password: AUTH_MESSAGES.passwordEmpty,
    });
  });
  it('email without a domain', () => {
    expect(validateLogin({ email: 'name@campus', password: 'x' })).toEqual({
      email: AUTH_MESSAGES.emailInvalid,
    });
  });
  it('valid input gives no errors, email case and spaces don’t matter', () => {
    expect(hasErrors(validateLogin({ email: ' Hannah@Campus.EXAMPLE ', password: 'x' }))).toBe(
      false,
    );
    expect(normalizeEmail(' Hannah@Campus.EXAMPLE ')).toBe('hannah@campus.example');
  });
});

describe('sign-up form validation', () => {
  const valid = {
    name: 'Hannah Brooks',
    email: 'hannah@campus.example',
    password: '12345678',
    consent: true,
  };

  it('valid input', () => {
    expect(validateRegister(valid)).toEqual({});
  });
  it('every field has an error, focus goes to the first one in form order', () => {
    const errors = validateRegister({ name: ' ', email: 'x', password: '1234567', consent: false });
    expect(errors).toEqual({
      name: AUTH_MESSAGES.nameEmpty,
      email: AUTH_MESSAGES.emailInvalid,
      password: AUTH_MESSAGES.passwordShort,
      consent: AUTH_MESSAGES.consentMissing,
    });
    expect(firstErrorField(errors, ['name', 'email', 'password', 'consent'])).toBe('name');
  });
  it('a password of exactly 8 characters is fine', () => {
    expect(validateRegister({ ...valid, password: 'abcdefgh' }).password).toBeUndefined();
  });
  it('no account is created without consent', () => {
    expect(validateRegister({ ...valid, consent: false })).toEqual({
      consent: AUTH_MESSAGES.consentMissing,
    });
  });
});
