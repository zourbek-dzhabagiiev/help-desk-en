import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  setOnExpired,
  fetchMe,
  login as apiLogin,
  logout as apiLogout,
  tokens,
} from '@/shared/api';
import { mapMe, type Me, SessionContext, type SessionValue } from '@/shared/auth';
import { anonymous, restoreSession, type SessionState } from './session-restore';

const EXPIRED_WITH_DRAFT_NOTICE = 'Your session ended. Sign in again. Your draft is saved.';

const initialState = (): SessionState =>
  tokens.get() ? { status: 'restoring', me: null, notice: null } : anonymous();

type SetState = Dispatch<SetStateAction<SessionState>>;

/* Restores the sign-in after a page reload and on “Retry” */
function useRestoreSession(setState: SetState): () => void {
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!tokens.get()) return;
    let cancelled = false;
    void restoreSession(fetchMe, () => tokens.set(null)).then(next => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, [attempt, setState]);

  return useCallback(() => {
    setState({ status: 'restoring', me: null, notice: null });
    setAttempt(n => n + 1);
  }, [setState]);
}

/* The client calls this when a refresh didn’t help: forget all data from the previous session */
function useExpiryHandler(setState: SetState): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    setOnExpired(() => {
      queryClient.clear();
      setState(prev => (prev.me ? anonymous(EXPIRED_WITH_DRAFT_NOTICE) : prev));
    });
    return () => setOnExpired(() => {});
  }, [queryClient, setState]);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState(initialState);
  const retry = useRestoreSession(setState);
  useExpiryHandler(setState);

  const login = useCallback(
    async (email: string, password: string) => {
      const me = mapMe(await apiLogin(email, password));
      queryClient.clear();
      setState({ status: 'authenticated', me, notice: null });
      return me;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    await apiLogout();
    queryClient.clear();
    setState(anonymous());
  }, [queryClient]);

  const updateMe = useCallback(
    (me: Me) => setState(prev => (prev.me ? { ...prev, me } : prev)),
    [],
  );

  const dismissNotice = useCallback(() => setState(prev => ({ ...prev, notice: null })), []);

  const value = useMemo<SessionValue>(
    () => ({ ...state, login, logout, updateMe, dismissNotice, retry }),
    [state, login, logout, updateMe, dismissNotice, retry],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
