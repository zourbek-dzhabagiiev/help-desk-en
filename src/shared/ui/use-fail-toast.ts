import { isApiError, isSessionExpired } from '@/shared/api';
import { useToast } from './toast-context';

const FALLBACK = 'Something went wrong. Try again.';

/* Error text for a toast; null: nothing to show, sign-in handles an expired session */
export function failText(error: unknown): string | null {
  if (isSessionExpired(error)) return null;
  return isApiError(error) ? error.text : FALLBACK;
}

export function useFailToast(): (error: unknown) => void {
  const toast = useToast();
  return error => {
    const text = failText(error);
    if (text) toast(text);
  };
}
