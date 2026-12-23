export const NOTIFICATION_TYPE = {
  ticket_created: 'Ticket created',
  ticket_assigned: 'Technician assigned',
  ticket_started: 'Work started',
  ticket_rejected: 'Technician declined',
  ticket_completed: 'Ticket completed',
  ticket_reopened: 'Ticket reopened',
  ticket_closed: 'Ticket closed',
  ticket_cancelled: 'Ticket canceled',
  ticket_commented: 'New comment',
  sla_breached: 'Deadline missed',
  sla_due_soon: 'Deadline approaching',
  file_added: 'File added',
  ticket_changed: 'Ticket updated',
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
