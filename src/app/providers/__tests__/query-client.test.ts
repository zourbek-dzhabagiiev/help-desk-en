import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import { shouldRetry } from '../query-client';

describe('shouldRetry', () => {
  it('doesn’t retry 4xx responses', () => {
    expect(shouldRetry(0, new ApiError(404))).toBe(false);
    expect(shouldRetry(0, new ApiError(401))).toBe(false);
  });

  it('retries a network or server failure once', () => {
    expect(shouldRetry(0, new ApiError(0))).toBe(true);
    expect(shouldRetry(0, new ApiError(500))).toBe(true);
    expect(shouldRetry(1, new ApiError(500))).toBe(false);
  });
});
