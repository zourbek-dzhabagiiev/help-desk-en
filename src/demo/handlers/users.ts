import { MANAGED_ROLES, type Role } from '@/domain/constants/roles';
import { invalid, ok, refuse, type Ctx } from '../http';
import { findUser, userDto } from '../views';

export const list = (ctx: Ctx): Response => ok(ctx.db.users.map(userDto));

const target = (ctx: Ctx) => findUser(ctx, Number(ctx.params.id));

function role(value: unknown): Role {
  return MANAGED_ROLES.find(r => r === value) ?? invalid('role', 'Нет такой роли');
}

export function approve(ctx: Ctx): Response {
  const user = target(ctx);
  if (user.status !== 'pending_approval') refuse(409, 'Аккаунт уже подтверждён.');
  const granted = role(ctx.body.role);
  user.status = 'active';
  if (!user.roles.includes(granted)) user.roles.push(granted);
  return ok(userDto(user));
}

export function block(ctx: Ctx): Response {
  const user = target(ctx);
  if (user.id === ctx.me.id) refuse(409, 'Себя заблокировать нельзя.');
  user.status = 'blocked';
  return ok(userDto(user));
}

export function addRole(ctx: Ctx): Response {
  const user = target(ctx);
  const added = role(ctx.body.role);
  if (!user.roles.includes(added)) user.roles.push(added);
  return ok(userDto(user));
}

export function removeRole(ctx: Ctx): Response {
  const user = target(ctx);
  if (user.id === ctx.me.id) refuse(409, 'Свои роли изменить нельзя.');
  user.roles = user.roles.filter(r => r !== ctx.params.role);
  return ok(userDto(user));
}
