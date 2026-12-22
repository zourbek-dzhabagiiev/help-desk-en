import { QueryClient } from '@tanstack/react-query';
import { isApiError } from '@/shared/api/errors';

const MAX_RETRIES = 1;

/* Повторяем только сбои связи и сервера: ответ 4xx (включая 401) от повтора не изменится */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
  return failureCount < MAX_RETRIES;
}

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry },
      mutations: { retry: false },
    },
  });

export const queryClient = createQueryClient();
