import { describe, expect, it, vi } from 'vitest';
import { ApiError, sessionExpiredError } from '@/shared/api/errors';
import { restoreSession } from '../session-restore';

const user = { id: 1, email: 'u@example.com', status: 'active' as const };

describe('restoreSession', () => {
  it('восстанавливает вход', async () => {
    const forget = vi.fn();
    const state = await restoreSession(async () => user, forget);
    expect(state).toMatchObject({ status: 'authenticated', me: { id: 1 } });
    expect(forget).not.toHaveBeenCalled();
  });

  it('забывает токены только при истёкшей сессии', async () => {
    const forget = vi.fn();
    const state = await restoreSession(() => Promise.reject(sessionExpiredError()), forget);
    expect(state.status).toBe('anonymous');
    expect(state.notice).toContain('Сессия завершилась');
    expect(forget).toHaveBeenCalledOnce();
  });

  it.each([new ApiError(0), new ApiError(502)])(
    'при сбое связи предлагает повторить и сохраняет токены (%#)',
    async error => {
      const forget = vi.fn();
      const state = await restoreSession(() => Promise.reject(error), forget);
      expect(state).toEqual({ status: 'unreachable', me: null, notice: error.text });
      expect(forget).not.toHaveBeenCalled();
    },
  );
});
