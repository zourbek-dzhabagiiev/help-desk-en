import type { UserDto } from '@/shared/api/dto';
import { isApiError, isSessionExpired } from '@/shared/api/errors';
import { mapMe } from '@/shared/auth/map-me';
import type { Me } from '@/shared/auth/user';
import type { SessionStatus } from '@/shared/auth/use-session';

export const EXPIRED_NOTICE = 'Сессия завершилась. Войдите снова.';
const UNKNOWN_FAILURE = 'Не удалось проверить вход.';

export interface SessionState {
  status: SessionStatus;
  me: Me | null;
  notice: string | null;
}

export const anonymous = (notice: string | null = null): SessionState => ({
  status: 'anonymous',
  me: null,
  notice,
});

/* Токены забываем только тогда, когда сервер подтвердил, что сессии больше нет */
export async function restoreSession(
  load: () => Promise<UserDto>,
  forget: () => void,
): Promise<SessionState> {
  try {
    return { status: 'authenticated', me: mapMe(await load()), notice: null };
  } catch (e) {
    if (isSessionExpired(e)) {
      forget();
      return anonymous(EXPIRED_NOTICE);
    }
    return { status: 'unreachable', me: null, notice: isApiError(e) ? e.text : UNKNOWN_FAILURE };
  }
}
