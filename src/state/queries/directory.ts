import { skipToken, useQuery } from '@tanstack/react-query';
import type { UserId } from '@/domain/types';
import { findUser, type UserDirectory } from '../directory';
import { queryKeys } from './keys';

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
