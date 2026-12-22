import { ERROR_CODES, isApiError } from '@/shared/api/errors';

const FALLBACK = 'Не удалось сохранить. Попробуйте ещё раз.';

/* Что показать под формой, если действие диалога бросило исключение.
   null — показывать нечего: истёкшую сессию обрабатывает сам вход. */
export function dialogErrorText(error: unknown): string | null {
  if (isApiError(error)) return error.is(ERROR_CODES.sessionExpired) ? null : error.text;
  if (error instanceof Error && error.message) return error.message;
  return FALLBACK;
}
