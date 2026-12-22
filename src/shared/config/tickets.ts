import type { Status } from './statuses';
import { STATUS_GROUP } from './statuses';

export const ATTACHMENT_KIND = {
  before: 'Фото «до»',
  after: 'Фото «после»',
  extra: 'Документы службы',
} as const;
export type AttachmentKind = keyof typeof ATTACHMENT_KIND;

export const LINK_KIND = {
  duplicate: 'Дубликат',
  related: 'Связанная',
  blocked_by: 'Ждёт другую заявку',
} as const;
export type LinkKind = keyof typeof LINK_KIND;

export const ACCEPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
  'video/mp4',
  'video/quicktime',
  'video/webm',
] as const;

/* Ключи действий над заявкой; сама таблица ACTIONS — в entities/ticket/model/actions.ts */
export const ACTION_KEYS = [
  'confirm',
  'reopen',
  'assign',
  'start',
  'complete',
  'reject',
  'edit',
  'link',
  'cancel',
] as const;
export type ActionKey = (typeof ACTION_KEYS)[number];

/* Кнопки статуса исполнителя: Новая → В работе → Готово и Отмена */
export const EXEC_STEPS = [
  { key: 'assigned', label: 'Новая', icon: 'inbox', of: STATUS_GROUP.readyToStart },
  { key: 'in_progress', label: 'В работе', icon: 'play', of: ['in_progress'] },
  { key: 'done', label: 'Готово', icon: 'check', of: STATUS_GROUP.finished },
  { key: 'cancelled', label: 'Отмена', icon: 'ban', of: ['cancelled'] },
] as const satisfies readonly {
  key: Status;
  label: string;
  icon: string;
  of: readonly Status[];
}[];

export const EXEC_MOVES = ['start', 'complete', 'exec_cancel'] as const;
export type ExecMove = (typeof EXEC_MOVES)[number];
