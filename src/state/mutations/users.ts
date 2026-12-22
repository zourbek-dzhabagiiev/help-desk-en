import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { UserDto } from '@/shared/api/dto';
import { addUserRole, approveUser, blockUser, removeUserRole } from '@/shared/api/endpoints/users';
import type { Role } from '@/shared/config/roles';
import { mergeUserRef } from '@/entities/user/model/user-ref';
import type { User } from '@/shared/auth/user';
import type { UserId } from '@/shared/config/ids';
import { rolePlan } from '@/entities/user/model/user-roles';
import { addUserRefs } from '@/entities/user/api/add-user-refs';
import { queryKeys } from '@/shared/api/query-keys';

/* Ответ сервера кладём в список сразу; полный перезапрос подтянет остальное */
function putUser(qc: QueryClient, dto: UserDto): void {
  qc.setQueryData<User[]>(queryKeys.users, list =>
    list?.map(u => (u.id === dto.id ? mergeUserRef(u, dto) : u)),
  );
  addUserRefs(qc, [dto]);
}

/* Роли меняются по одной: сервер не принимает набор целиком */
async function applyRolePlan(
  id: UserId,
  roles: readonly Role[],
  target: Role,
): Promise<UserDto | null> {
  const { add, remove } = rolePlan(roles, target);
  let last: UserDto | null = null;
  for (const role of add) last = await addUserRole(id, role);
  for (const role of remove) last = await removeUserRole(id, role);
  return last;
}

function useUserAction<V>(run: (vars: V) => Promise<UserDto | null>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: V): Promise<UserDto | null> => {
      const dto = await run(vars);
      if (dto) putUser(qc, dto);
      return dto;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.users }),
  });
}

export const useApproveUser = () =>
  useUserAction(async (v: { user: User; role: Role }) => {
    const approved = await approveUser(v.user.id, v.role);
    return (await applyRolePlan(v.user.id, approved.role_codes ?? [], v.role)) ?? approved;
  });

export const useSetUserRole = () =>
  useUserAction((v: { user: User; role: Role }) => applyRolePlan(v.user.id, v.user.roles, v.role));

export const useBlockUser = () => useUserAction((v: { user: User }) => blockUser(v.user.id));
