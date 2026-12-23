import { type UserDto, isApiError, isSessionExpired } from '@/shared/api';
import { mapMe, type Me, type SessionStatus } from '@/shared/auth';

export const EXPIRED_NOTICE = 'Your session ended. Sign in again.';
const UNKNOWN_FAILURE = 'Couldn’t check your sign-in.';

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

/* Drop the tokens only once the server has confirmed the session is gone */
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
