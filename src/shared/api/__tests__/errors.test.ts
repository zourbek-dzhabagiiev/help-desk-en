import { describe, expect, it } from 'vitest';
import {
  ApiError,
  ERROR_CODES,
  errorFromResponse,
  isSessionExpired,
  messageFor,
  networkError,
  sessionExpiredError,
} from '../errors';

describe('ApiError', () => {
  it('берёт сообщение из detail, иначе по статусу', () => {
    expect(new ApiError(400, { detail: 'Плохо' }).message).toBe('Плохо');
    expect(new ApiError(404).message).toBe(messageFor(404));
    expect(new ApiError(503).message).toBe(messageFor(500));
  });

  it('field() и text берут ошибки полей', () => {
    const e = new ApiError(400, { errors: { email: ['Занят', 'Ещё'], phone: 'Неверный' } });
    expect(e.field('email')).toBe('Занят');
    expect(e.field('phone')).toBe('Неверный');
    expect(e.field('none')).toBe('');
    expect(e.text).toBe('Занят Ещё Неверный');
  });

  it('text без ошибок полей — detail', () => {
    expect(new ApiError(400, { detail: 'Общая', errors: {} }).text).toBe('Общая');
  });
});

describe('коды ошибок', () => {
  it('сессия истекла', () => {
    const e = sessionExpiredError();
    expect(e.status).toBe(401);
    expect(e.code).toBe(ERROR_CODES.sessionExpired);
    expect(isSessionExpired(e)).toBe(true);
    expect(isSessionExpired(new Error('x'))).toBe(false);
  });

  it('таймаут: разный текст для чтения и записи', () => {
    const timeout = Object.assign(new Error('t'), { name: 'TimeoutError' });
    const get = networkError(timeout, 'GET');
    const post = networkError(timeout, 'POST');
    expect(get.code).toBe('TIMEOUT');
    expect(get.status).toBe(0);
    expect(post.message).not.toBe(get.message);
  });

  it('обрыв связи — статус 0 без кода', () => {
    const e = networkError(new TypeError('fail'), 'GET');
    expect(e.status).toBe(0);
    expect(e.code).toBe('');
  });
});

describe('errorFromResponse', () => {
  it('разбирает Problem Details', async () => {
    const r = new Response(JSON.stringify({ code: 'USER_NOT_APPROVED', detail: 'Ждите' }), {
      status: 403,
    });
    const e = await errorFromResponse(r);
    expect(e.status).toBe(403);
    expect(e.code).toBe(ERROR_CODES.userNotApproved);
    expect(e.message).toBe('Ждите');
  });

  it('не JSON — только статус', async () => {
    const e = await errorFromResponse(new Response('<html>', { status: 502 }));
    expect(e.code).toBe('');
    expect(e.message).toBe(messageFor(502));
  });
});
