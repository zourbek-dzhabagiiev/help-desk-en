export const NOTIFICATION_TYPE = {
  ticket_created: 'Заявка создана',
  ticket_assigned: 'Назначен исполнитель',
  ticket_started: 'Работы начаты',
  ticket_rejected: 'Исполнитель отказался',
  ticket_completed: 'Заявка выполнена',
  ticket_reopened: 'Заявка переоткрыта',
  ticket_closed: 'Заявка закрыта',
  ticket_cancelled: 'Заявка отменена',
  ticket_commented: 'Новый комментарий',
  sla_breached: 'Нарушен срок',
  sla_due_soon: 'Срок скоро истекает',
  file_added: 'Добавлен файл',
  ticket_changed: 'Заявка изменена',
} as const;

export type NotificationType = keyof typeof NOTIFICATION_TYPE;

export const HISTORY_ACTIONS = [
  'created',
  'status_changed',
  'assignee_changed',
  'comment_added',
  'attachment_added',
  'attachment_deleted',
  'deadline_changed',
  'field_changed',
  'link_added',
  'sla_breached',
] as const;
export type HistoryAction = (typeof HISTORY_ACTIONS)[number];
