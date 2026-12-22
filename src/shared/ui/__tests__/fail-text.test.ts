import { describe, expect, it } from 'vitest';
import { ApiError, ERROR_CODES } from '@/shared/api/errors';
import { failText } from '../use-fail-toast';

describe('текст ошибки для тоста', () => {
  it('для неизвестной ошибки — общая фраза', () => {
    expect(failText(new Error('x'))).toBe('Что-то пошло не так. Попробуйте ещё раз.');
  });
  it('для истёкшей сессии — ничего', () => {
    expect(failText(new ApiError(401, { code: ERROR_CODES.sessionExpired }))).toBeNull();
  });
});
