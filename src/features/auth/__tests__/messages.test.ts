import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import type { Me } from '@/shared/auth/user';
import { loginErrorText, registerFailure, welcomeText } from '../messages';

describe('текст ошибки входа', () => {
  it('аккаунт не подтверждён и заблокирован', () => {
    expect(loginErrorText(new ApiError(403, { code: 'USER_NOT_APPROVED' }))).toMatch(
      /ещё не подтверждён/,
    );
    expect(loginErrorText(new ApiError(403, { code: 'USER_BLOCKED' }))).toMatch(/заблокирован/);
  });
  it('неверные данные: 400 и 401', () => {
    expect(loginErrorText(new ApiError(401))).toBe('Неверная почта или пароль.');
    expect(loginErrorText(new ApiError(400))).toBe('Неверная почта или пароль.');
  });
  it('таймаут и обрыв связи показывают текст клиента', () => {
    expect(
      loginErrorText(new ApiError(0, { code: 'TIMEOUT', detail: 'Сервер долго не отвечает.' })),
    ).toBe('Сервер долго не отвечает.');
    expect(loginErrorText(new ApiError(0))).toMatch(/Нет связи/);
    expect(loginErrorText(new ApiError(429))).toMatch(/Слишком много/);
  });
  it('посторонняя ошибка', () => {
    expect(loginErrorText(new Error('x'))).toBe('Не удалось войти.');
  });
});

describe('ошибка регистрации', () => {
  it('ошибка поля сервера привязывается к полю', () => {
    const e = new ApiError(400, { errors: { email: ['Почта уже занята'] } });
    expect(registerFailure(e)).toEqual({ field: 'email', message: 'Почта уже занята' });
  });
  it('без поля — общее сообщение', () => {
    expect(registerFailure(new ApiError(500))).toEqual({
      message: 'Сервер сейчас не отвечает. Попробуйте чуть позже.',
    });
    expect(registerFailure(new Error('x')).field).toBeUndefined();
  });
});

describe('приветствие', () => {
  it('имя и роль', () => {
    const me = { name: 'Берс Барахоев', roles: ['executor'] } as unknown as Me;
    expect(welcomeText(me)).toBe('Здравствуйте, Берс! Вы вошли как исполнитель.');
  });
});
