import { skipToken, useQuery } from '@tanstack/react-query';
import type { UserId } from '@/shared/config/ids';
import { findUser, type UserDirectory } from '../model/directory';
import { queryKeys } from '@/shared/api/query-keys';

const EMPTY: UserDirectory = {};

/* Справочник имён пополняют запросы заявок и пользователей (cache.addUserRefs); сам он ничего не грузит */
export function useDirectory(): UserDirectory {
  const { data } = useQuery({
    queryKey: queryKeys.directory,
    queryFn: skipToken,
    initialData: EMPTY,
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return data ?? EMPTY;
}

export const useUser = (id: UserId | null) => findUser(useDirectory(), id);
