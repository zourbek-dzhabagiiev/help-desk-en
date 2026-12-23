import { createContext, useContext } from 'react';
import type { Me } from './user';

/* restoring: tokens exist but the user is still being checked, so neither sign-in screens nor the shell show yet */
export type SessionStatus = 'restoring' | 'unreachable' | 'anonymous' | 'authenticated';

export interface SessionValue {
  status: SessionStatus;
  me: Me | null;
  /* Why the user was sent back to sign-in (for example, the session ended) */
  notice: string | null;
  login: (email: string, password: string) => Promise<Me>;
  logout: () => Promise<void>;
  /* The profile changed on the server: the shell and screens show the new data at once */
  updateMe: (me: Me) => void;
  dismissNotice: () => void;
  /* Check the saved sign-in again after a network failure */
  retry: () => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession called outside SessionProvider');
  return value;
}

export const useIsSignedIn = (): boolean => useSession().status === 'authenticated';
