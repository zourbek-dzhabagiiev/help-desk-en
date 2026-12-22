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
import { setOnExpired } from '@/shared/api/client';
import { fetchMe, login as apiLogin, logout as apiLogout } from '@/shared/api/endpoints/auth';
import { tokens } from '@/shared/api/tokens';
import { mapMe } from '@/shared/auth/map-me';
import type { Me } from '@/shared/auth/user';
import { anonymous, restoreSession, type SessionState } from './session-restore';
import { SessionContext, type SessionValue } from '@/shared/auth/use-session';

const EXPIRED_WITH_DRAFT_NOTICE =
  'Сессия завершилась. Войдите снова — введённые данные черновика сохранены.';

const initialState = (): SessionState =>
  tokens.get() ? { status: 'restoring', me: null, notice: null } : anonymous();

type SetState = Dispatch<SetStateAction<SessionState>>;

/* Восстановление входа после перезагрузки страницы и по кнопке «Повторить» */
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

/* Клиент зовёт это, когда refresh не помог: данные прошлой сессии забываем целиком */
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
