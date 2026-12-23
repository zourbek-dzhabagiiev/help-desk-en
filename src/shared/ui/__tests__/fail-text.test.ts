import { describe, expect, it } from 'vitest';
import { ApiError, ERROR_CODES } from '@/shared/api';
import { failText } from '../use-fail-toast';

describe('toast error text', () => {
  it('an unknown error gets a generic phrase', () => {
    expect(failText(new Error('x'))).toBe('Something went wrong. Try again.');
  });
  it('an expired session gets nothing', () => {
    expect(failText(new ApiError(401, { code: ERROR_CODES.sessionExpired }))).toBeNull();
  });
});
