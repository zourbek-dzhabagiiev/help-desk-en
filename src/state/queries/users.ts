import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchUsers } from '@/api/endpoints/users';
import { mergeUserRef } from '@/domain/mappers';
import { isAdmin } from '@/domain/permissions';
import type { User } from '@/domain/types';
import { useSession } from '../use-session';
import { addUserRefs } from './cache';
import { queryKeys } from './keys';
import { STALE } from './timing';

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
