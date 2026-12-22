import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { User } from '@/shared/auth/user';
import { filterUsers, parseTab } from './filter';

/* Вкладка и поиск живут в адресе: `#/users?tab=pending&q=анна` */
export function useUsersList(users: readonly User[]) {
  const [params, setParams] = useSearchParams();
  const tab = parseTab(params.get('tab'));
  const q = params.get('q')?.trim() ?? '';
  const list = useMemo(() => filterUsers(users, tab, q), [users, tab, q]);

  const search = useCallback(
    (text: string) => {
      const next = new URLSearchParams(params);
      if (text) next.set('q', text);
      else next.delete('q');
      setParams(next, { replace: true });
    },
    [params, setParams],
  );
  return { tab, q, list, search };
}
