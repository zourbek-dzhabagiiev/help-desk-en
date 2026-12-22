import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api/errors';
import { shouldRetry } from '../query-client';

describe('shouldRetry', () => {
  it('не повторяет ответы 4xx', () => {
    expect(shouldRetry(0, new ApiError(404))).toBe(false);
    expect(shouldRetry(0, new ApiError(401))).toBe(false);
  });

  it('повторяет сбой связи и сервера один раз', () => {
    expect(shouldRetry(0, new ApiError(0))).toBe(true);
    expect(shouldRetry(0, new ApiError(500))).toBe(true);
    expect(shouldRetry(1, new ApiError(500))).toBe(false);
  });
});
