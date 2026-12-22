import type { NotificationDto, NotificationPrefsDto, UnreadCountDto } from '../dto';
import { fetchAll, request } from '../client';

export const fetchNotifications = () => fetchAll<NotificationDto>('/notifications/');

export const fetchUnreadCount = () => request<UnreadCountDto>('/notifications/unread-count/');

export const markRead = (id: number) =>
  request<null>(`/notifications/${id}/read/`, { method: 'POST' });

export const markAllRead = () => request<null>('/notifications/read-all/', { method: 'POST' });

export const fetchPrefs = () => request<NotificationPrefsDto>('/notifications/preferences/');

export const patchPrefs = (body: NotificationPrefsDto) =>
  request<NotificationPrefsDto>('/notifications/preferences/', { method: 'PATCH', body });
