import { ApiError, ERROR_CODES, isApiError } from '@/shared/api';
import { ROLES } from '@/shared/config';
import { firstName } from '@/shared/lib/format';
import { primaryRole } from '@/entities/user';
import type { Me } from '@/shared/auth';
import type { RegisterField } from './validation';

export function loginErrorText(e: unknown): string {
  if (!isApiError(e)) return 'Couldn’t sign in.';
  if (e.is(ERROR_CODES.userNotApproved)) {
    return 'Your account isn’t approved yet. The administrator has received your access request.';
  }
  if (e.is(ERROR_CODES.userBlocked)) {
    return 'Your account is blocked. Contact the campus administrator.';
  }
  if (e.status === 401 || e.status === 400) return 'Wrong email or password.';
  return e.text || 'Couldn’t sign in.';
}

export const welcomeText = (me: Me): string =>
  `Hello, ${firstName(me)}! You’re signed in as ${ROLES[primaryRole(me)].toLowerCase()}.`;

export interface RegisterFailure {
  /* The field a server error belongs to; without one the error is general */
  field?: Extract<RegisterField, 'email' | 'password'>;
  message: string;
}

const SERVER_FIELDS = ['email', 'password'] as const;

export function registerFailure(e: unknown): RegisterFailure {
  if (!(e instanceof ApiError)) return { message: 'Couldn’t submit your request. Try again.' };
  const field = SERVER_FIELDS.find(k => e.field(k));
  return field ? { field, message: e.field(field) } : { message: e.text };
}
