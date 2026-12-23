import { skipToken, useQuery } from '@tanstack/react-query';
import type { UserId } from '@/shared/config';
import { findUser, type UserDirectory } from '../model/directory';
import { queryKeys } from '@/shared/api';

const EMPTY: UserDirectory = {};

/* Ticket and user requests fill the name directory (cache.addUserRefs); it loads nothing itself */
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
