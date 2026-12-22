import type { QueryClient } from '@tanstack/react-query';
import { type UserRefDto, queryKeys } from '@/shared/api';
import { withUserRefs, type UserDirectory } from '../model/directory';

export function addUserRefs(qc: QueryClient, refs: Iterable<UserRefDto>): void {
  qc.setQueryData<UserDirectory>(queryKeys.directory, old => withUserRefs(old ?? {}, refs));
}
