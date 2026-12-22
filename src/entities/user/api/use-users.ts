import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUsers } from '@/shared/api/endpoints/users';
import { mergeUserRef } from '@/entities/user/model/user-ref';
import { isAdmin } from '../model/roles';
import type { User } from '@/shared/auth/user';
import { useSession } from '@/shared/auth/use-session';
import { addUserRefs } from './add-user-refs';
import { queryKeys } from '@/shared/api/query-keys';
import { STALE } from '@/shared/api/timing';

/* Список всех пользователей отдаётся только администраторам */
export function useUsers() {
  const qc = useQueryClient();
  const { me } = useSession();
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: async (): Promise<User[]> => {
      const dtos = await fetchUsers();
      addUserRefs(qc, dtos);
      return dtos.map(dto => mergeUserRef(undefined, dto));
    },
    enabled: isAdmin(me),
    staleTime: STALE.users,
  });
}
