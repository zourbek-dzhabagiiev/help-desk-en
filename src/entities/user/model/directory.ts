import { mergeUserRef, userRefId } from '@/entities/user/model/user-ref';
import type { UserRefDto } from '@/shared/api/dto';
import type { User } from '@/shared/auth/user';
import type { UserId } from '@/shared/config/ids';

/* Все пользователи, которых мы видели: из /users/ и из вложенных объектов заявок.
   Нужен, чтобы по id показать имя автора, заявителя или исполнителя. */
export type UserDirectory = Readonly<Record<string, User>>;

const sameUser = (a: User, b: User): boolean =>
  a.name === b.name &&
  a.email === b.email &&
  a.phone === b.phone &&
  a.status === b.status &&
  a.hidden === b.hidden &&
  a.roles.length === b.roles.length &&
  a.roles.every((r, i) => r === b.roles[i]);

/* Если ничего не изменилось, возвращает тот же объект — подписчики не перерисовываются */
export function withUserRef(dir: UserDirectory, u: UserRefDto): UserDirectory {
  const id = userRefId(u);
  const prev = dir[String(id)];
  const next = mergeUserRef(prev, u);
  return prev && sameUser(prev, next) ? dir : { ...dir, [String(id)]: next };
}

export function withUserRefs(dir: UserDirectory, refs: Iterable<UserRefDto>): UserDirectory {
  let result = dir;
  for (const u of refs) result = withUserRef(result, u);
  return result;
}

export const findUser = (dir: UserDirectory, id: UserId | null): User | undefined =>
  id === null ? undefined : dir[String(id)];
