import { describe, expect, it } from 'vitest';
import {
  AUTH_MESSAGES,
  firstErrorField,
  hasErrors,
  normalizeEmail,
  validateLogin,
  validateRegister,
} from '../validation';

describe('проверка формы входа', () => {
  it('пустая почта и пароль', () => {
    expect(validateLogin({ email: '  ', password: '' })).toEqual({
      email: AUTH_MESSAGES.emailEmpty,
      password: AUTH_MESSAGES.passwordEmpty,
    });
  });
  it('почта без домена', () => {
    expect(validateLogin({ email: 'name@campus', password: 'x' })).toEqual({
      email: AUTH_MESSAGES.emailInvalid,
    });
  });
  it('верные данные ошибок не дают, регистр и пробелы почты не мешают', () => {
    expect(hasErrors(validateLogin({ email: ' Hadi@Campus.RU ', password: 'x' }))).toBe(false);
    expect(normalizeEmail(' Hadi@Campus.RU ')).toBe('hadi@campus.ru');
  });
});

describe('проверка формы регистрации', () => {
  const valid = {
    name: 'Хади Хамхоева',
    email: 'hadi@campus.ru',
    password: '12345678',
    consent: true,
  };

  it('верные данные', () => {
    expect(validateRegister(valid)).toEqual({});
  });
  it('все поля с ошибками, фокус — на первом по порядку формы', () => {
    const errors = validateRegister({ name: ' ', email: 'x', password: '1234567', consent: false });
    expect(errors).toEqual({
      name: AUTH_MESSAGES.nameEmpty,
      email: AUTH_MESSAGES.emailInvalid,
      password: AUTH_MESSAGES.passwordShort,
      consent: AUTH_MESSAGES.consentMissing,
    });
    expect(firstErrorField(errors, ['name', 'email', 'password', 'consent'])).toBe('name');
  });
  it('пароль ровно из 8 символов подходит', () => {
    expect(validateRegister({ ...valid, password: 'abcdefgh' }).password).toBeUndefined();
  });
  it('без согласия аккаунт не создаётся', () => {
    expect(validateRegister({ ...valid, consent: false })).toEqual({
      consent: AUTH_MESSAGES.consentMissing,
    });
  });
});
