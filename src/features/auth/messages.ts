import { ApiError, ERROR_CODES, isApiError } from '@/shared/api/errors';
import { ROLES } from '@/shared/config/roles';
import { firstName } from '@/shared/lib/format/format';
import { primaryRole } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { RegisterField } from './validation';

export function loginErrorText(e: unknown): string {
  if (!isApiError(e)) return 'Не удалось войти.';
  if (e.is(ERROR_CODES.userNotApproved)) {
    return 'Аккаунт ещё не подтверждён. Администратор получил заявку на доступ.';
  }
  if (e.is(ERROR_CODES.userBlocked)) {
    return 'Аккаунт заблокирован. Обратитесь к администратору кампуса.';
  }
  if (e.status === 401 || e.status === 400) return 'Неверная почта или пароль.';
  return e.text || 'Не удалось войти.';
}

export const welcomeText = (me: Me): string =>
  `Здравствуйте, ${firstName(me)}! Вы вошли как ${ROLES[primaryRole(me)].toLowerCase()}.`;

export interface RegisterFailure {
  /* Поле, к которому относится ошибка сервера; без него ошибка общая */
  field?: Extract<RegisterField, 'email' | 'password'>;
  message: string;
}

const SERVER_FIELDS = ['email', 'password'] as const;

export function registerFailure(e: unknown): RegisterFailure {
  if (!(e instanceof ApiError))
    return { message: 'Не удалось отправить заявку. Попробуйте ещё раз.' };
  const field = SERVER_FIELDS.find(k => e.field(k));
  return field ? { field, message: e.field(field) } : { message: e.text };
}
