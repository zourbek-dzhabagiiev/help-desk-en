import { useQuery } from '@tanstack/react-query';
import { fetchNotifications, fetchPrefs, fetchUnreadCount } from '../endpoints/notifications';
import { mapNotification, mapPrefs } from './mappers';
import type { AppNotification, NotificationPrefs } from './notification';
import { useSession } from '@/shared/auth/use-session';
import { queryKeys } from '../query-keys';
import { POLL, STALE } from '../timing';

export function useNotifications() {
  const { me } = useSession();
  const userId = me?.id;
  return useQuery({
    queryKey: queryKeys.notifications.list,
    queryFn: async (): Promise<AppNotification[]> => {
      const list = await fetchNotifications();
      return list.map(n => mapNotification(n, userId ?? ''));
    },
    enabled: userId !== undefined,
    staleTime: STALE.notifications,
  });
}

/* Бейдж в меню; сбой счётчика не критичен — ошибка просто остаётся в результате запроса */
export function useUnreadCount() {
  const { me } = useSession();
  return useQuery({
    queryKey: queryKeys.notifications.unread,
    queryFn: async (): Promise<number> => (await fetchUnreadCount()).unread,
    enabled: me !== null,
    staleTime: STALE.notifications,
    refetchInterval: POLL.unread,
  });
}

export function useNotificationPrefs() {
  const { me } = useSession();
  return useQuery({
    queryKey: queryKeys.notifications.prefs,
    queryFn: async (): Promise<NotificationPrefs> => mapPrefs(await fetchPrefs()),
    enabled: me !== null,
  });
}
