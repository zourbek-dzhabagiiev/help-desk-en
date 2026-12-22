import type { IconName } from '@/shared/ui/icon-names';
import { NOTIFICATION_TYPE, type NotificationType } from '@/shared/config/notifications';
import type { AppNotification } from '@/shared/api/notifications/notification';

interface TypeView {
  icon: IconName;
  /* Пустой текст — берётся название типа */
  text: string;
}

const TYPE_VIEW: Record<NotificationType, TypeView> = {
  ticket_created: { icon: 'sparkles', text: 'Новая заявка' },
  ticket_assigned: { icon: 'user-plus', text: '' },
  ticket_started: { icon: 'play', text: 'Исполнитель начал работу' },
  ticket_rejected: { icon: 'arrow-left', text: 'Исполнитель отказался от заявки' },
  ticket_completed: { icon: 'circle-check', text: 'Работы выполнены — примите и оцените' },
  ticket_reopened: { icon: 'rotate-ccw', text: 'Заявку переоткрыли' },
  ticket_closed: { icon: 'shield', text: 'Заявка закрыта' },
  ticket_cancelled: { icon: 'ban', text: 'Заявку отменили' },
  ticket_commented: { icon: 'message-square', text: 'Новый комментарий' },
  sla_breached: { icon: 'triangle-alert', text: 'Нарушен срок' },
  sla_due_soon: { icon: 'clock', text: 'Срок скоро истекает' },
  file_added: { icon: 'paperclip', text: 'Добавлен файл' },
  ticket_changed: { icon: 'pencil', text: 'Заявку изменили' },
};

export const notificationIcon = (type: NotificationType): IconName =>
  (TYPE_VIEW as Partial<Record<string, TypeView>>)[type]?.icon ?? 'bell';

export function notificationText(n: Pick<AppNotification, 'title' | 'type'>): string {
  const known = (TYPE_VIEW as Partial<Record<string, TypeView>>)[n.type];
  return n.title || known?.text || NOTIFICATION_TYPE[n.type] || '';
}
