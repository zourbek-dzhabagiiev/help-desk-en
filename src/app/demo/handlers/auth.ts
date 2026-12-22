import { ERROR_CODES } from '@/shared/api/errors';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/shared/config/demo-accounts';
import { nextId, type DbUser } from '../db';
import { invalid, noContent, ok, refuse, required, text, type Ctx } from '../http';
import { defaultPrefs } from '../seed/users';
import { userDto } from '../views';

export const ACCESS_PREFIX = 'demo.';
const REFRESH_PREFIX = 'demo-refresh.';

const byEmail = (ctx: Ctx, email: string) =>
  ctx.db.users.find(u => u.email === email.toLowerCase());

/* Пароли не хранятся: у демо-аккаунтов он общий, у зарегистрированных подойдёт любой */
const passwordFits = (u: DbUser, password: string): boolean =>
  !DEMO_ACCOUNTS.some(a => a.email === u.email) || password === DEMO_PASSWORD;

export function login(ctx: Ctx): Response {
  const user = byEmail(ctx, text(ctx, 'email'));
  if (!user || !passwordFits(user, text(ctx, 'password'))) {
    return refuse(401, 'Неверная почта или пароль.');
  }
  if (user.status === 'pending_approval') {
    refuse(403, 'Аккаунт не подтверждён.', { code: ERROR_CODES.userNotApproved });
  }
  if (user.status === 'blocked') {
    refuse(403, 'Аккаунт заблокирован.', { code: ERROR_CODES.userBlocked });
  }
  return ok({
    access: ACCESS_PREFIX + user.id,
    refresh: REFRESH_PREFIX + user.id,
    user: userDto(user),
  });
}

export function refresh(ctx: Ctx): Response {
  const token = text(ctx, 'refresh');
  const id = token.startsWith(REFRESH_PREFIX) ? Number(token.slice(REFRESH_PREFIX.length)) : 0;
  const user = ctx.db.users.find(u => u.id === id && u.status === 'active');
  if (!user) return refuse(401, 'Сессия завершилась.');
  return ok({ access: ACCESS_PREFIX + user.id, refresh: token });
}

export const logout = (): Response => noContent();

export function register(ctx: Ctx): Response {
  const email = required(ctx, 'email', 'Укажите почту').toLowerCase();
  if (byEmail(ctx, email)) invalid('email', 'Аккаунт с такой почтой уже есть');
  if (text(ctx, 'password').length < 8) invalid('password', 'Пароль короче 8 символов');
  const user: DbUser = {
    id: nextId(ctx.db),
    email,
    full_name: text(ctx, 'full_name'),
    phone: text(ctx, 'phone'),
    roles: ['employee'],
    status: 'pending_approval',
    prefs: defaultPrefs(),
  };
  ctx.db.users.push(user);
  return ok(userDto(user), 201);
}

export const me = (ctx: Ctx): Response => ok(userDto(ctx.me));

export function patchMe(ctx: Ctx): Response {
  if ('full_name' in ctx.body) {
    ctx.me.full_name = required(ctx, 'full_name', 'Имя не может быть пустым');
  }
  if ('phone' in ctx.body) ctx.me.phone = text(ctx, 'phone');
  return me(ctx);
}

export const consent = (): Response =>
  ok({
    version: '1.0',
    body: 'Это демонстрация: введённые данные никуда не отправляются и хранятся только в вашем браузере.',
  });
