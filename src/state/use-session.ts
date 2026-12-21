import { createContext, useContext } from 'react';
import type { Me } from '@/domain/types';

/* restoring — токены есть, но пользователя ещё проверяем; экраны входа и оболочку пока не показываем */
export type SessionStatus = 'restoring' | 'unreachable' | 'anonymous' | 'authenticated';

export interface SessionValue {
  status: SessionStatus;
  me: Me | null;
  /* Почему пользователя вернули на вход (например, сессия завершилась) */
  notice: string | null;
  login: (email: string, password: string) => Promise<Me>;
  logout: () => Promise<void>;
  /* Профиль изменили на сервере: оболочка и экраны сразу показывают новые данные */
  updateMe: (me: Me) => void;
  dismissNotice: () => void;
  /* Повторить проверку сохранённого входа после сбоя связи */
  retry: () => void;
}

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession вызван вне SessionProvider');
  return value;
}

export const useIsSignedIn = (): boolean => useSession().status === 'authenticated';
