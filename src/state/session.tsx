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
import { setOnExpired } from '@/api/client';
import { fetchMe, login as apiLogin, logout as apiLogout } from '@/api/endpoints/auth';
import { isSessionExpired } from '@/api/errors';
import { tokens } from '@/api/tokens';
import { mapMe } from '@/domain/mappers';
import type { Me } from '@/domain/types';
import { SessionContext, type SessionStatus, type SessionValue } from './use-session';

const EXPIRED_NOTICE = 'Сессия завершилась. Войдите снова.';
const EXPIRED_WITH_DRAFT_NOTICE =
  'Сессия завершилась. Войдите снова — введённые данные черновика сохранены.';

interface State {
  status: SessionStatus;
  me: Me | null;
  notice: string | null;
}

const initialState = (): State => ({
  status: tokens.get() ? 'restoring' : 'anonymous',
  me: null,
  notice: null,
});

const anonymous = (notice: string | null = null): State => ({
  status: 'anonymous',
  me: null,
  notice,
});

type SetState = Dispatch<SetStateAction<State>>;

/* Восстановление входа после перезагрузки страницы */
function useRestoreSession(setState: SetState): void {
  useEffect(() => {
    if (!tokens.get()) return;
    let cancelled = false;
    fetchMe().then(
      user => {
        if (!cancelled) setState({ status: 'authenticated', me: mapMe(user), notice: null });
      },
      (e: unknown) => {
        tokens.set(null);
        if (!cancelled) setState(anonymous(isSessionExpired(e) ? EXPIRED_NOTICE : null));
      },
    );
    return () => {
      cancelled = true;
    };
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
  useRestoreSession(setState);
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
    () => ({ ...state, login, logout, updateMe, dismissNotice }),
    [state, login, logout, updateMe, dismissNotice],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
