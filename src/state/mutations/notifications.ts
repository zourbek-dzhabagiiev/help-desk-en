import { useMutation, useQueryClient } from '@tanstack/react-query';
import { markAllRead, markRead, patchPrefs } from '@/api/endpoints/notifications';
import { prefsToBody } from '@/domain/mappers';
import type { NotificationPrefs } from '@/domain/types';
import { queryKeys } from '../queries/keys';

export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => markRead(id),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => markAllRead(),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  });
}

export function useSaveNotificationPrefs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prefs: NotificationPrefs) => patchPrefs(prefsToBody(prefs)),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications.prefs }),
  });
}
