import { MS } from '@/domain/constants/limits';

/* Сколько данные считаются свежими: пока свежие, повторный запрос не уходит */
export const STALE = {
  tickets: 3e3,
  refs: 10 * MS.minute,
  users: MS.minute,
  notifications: 30e3,
  reports: 30e3,
} as const;

/* Фоновое обновление; в скрытой вкладке TanStack Query его приостанавливает */
export const POLL = {
  tickets: 30e3,
  unread: MS.minute,
} as const;
