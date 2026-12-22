import type { QueryClient } from '@tanstack/react-query';
import type { UserRefDto } from '@/shared/api/dto';
import { queryKeys } from '@/shared/api/query-keys';
import { withUserRefs, type UserDirectory } from '../model/directory';

export function addUserRefs(qc: QueryClient, refs: Iterable<UserRefDto>): void {
  qc.setQueryData<UserDirectory>(queryKeys.directory, old => withUserRefs(old ?? {}, refs));
}
