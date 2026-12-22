import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUsers, queryKeys, STALE } from '@/shared/api';
import { mergeUserRef } from '../model/user-ref';
import { isAdmin } from '../model/roles';
import { type User, useSession } from '@/shared/auth';
import { addUserRefs } from './add-user-refs';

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
