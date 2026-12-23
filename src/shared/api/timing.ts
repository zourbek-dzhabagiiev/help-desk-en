import { MS } from '@/shared/config';

/* How long data stays fresh: no repeat request is sent until then */
export const STALE = {
  tickets: 3e3,
  refs: 10 * MS.minute,
  users: MS.minute,
  notifications: 30e3,
  reports: 30e3,
} as const;

/* Background refetch; TanStack Query pauses it in a hidden tab */
export const POLL = {
  tickets: 30e3,
  unread: MS.minute,
} as const;
