import { MANAGED_ROLES, type Role } from '@/shared/config';
import { invalid, ok, refuse, type Ctx } from '../http';
import { findUser, userDto } from '../views';

export const list = (ctx: Ctx): Response => ok(ctx.db.users.map(userDto));

const target = (ctx: Ctx) => findUser(ctx, Number(ctx.params.id));

function role(value: unknown): Role {
  return MANAGED_ROLES.find(r => r === value) ?? invalid('role', 'No such role');
}

export function approve(ctx: Ctx): Response {
  const user = target(ctx);
  if (user.status !== 'pending_approval') refuse(409, 'This account is already approved.');
  const granted = role(ctx.body.role);
  user.status = 'active';
  if (!user.roles.includes(granted)) user.roles.push(granted);
  return ok(userDto(user));
}

export function block(ctx: Ctx): Response {
  const user = target(ctx);
  if (user.id === ctx.me.id) refuse(409, 'You can’t block yourself.');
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
  if (user.id === ctx.me.id) refuse(409, 'You can’t change your own roles.');
  user.roles = user.roles.filter(r => r !== ctx.params.role);
  return ok(userDto(user));
}
