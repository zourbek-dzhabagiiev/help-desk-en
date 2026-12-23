import { ERROR_CODES, isApiError } from '@/shared/api';

const FALLBACK = 'Couldn’t save. Try again.';

/* What to show under the form when a dialog action throws.
   null: nothing to show, sign-in handles an expired session. */
export function dialogErrorText(error: unknown): string | null {
  if (isApiError(error)) return error.is(ERROR_CODES.sessionExpired) ? null : error.text;
  if (error instanceof Error && error.message) return error.message;
  return FALLBACK;
}
