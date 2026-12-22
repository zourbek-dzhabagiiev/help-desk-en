import { isApiError, isSessionExpired } from '@/shared/api/errors';
import { useToast } from './toast-context';

const FALLBACK = 'Что-то пошло не так. Попробуйте ещё раз.';

/* Текст ошибки для тоста; null — показывать нечего: истёкшую сессию обрабатывает сам вход */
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
