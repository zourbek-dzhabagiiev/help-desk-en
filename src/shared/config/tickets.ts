import type { Status } from './statuses';
import { STATUS_GROUP } from './statuses';

export const ATTACHMENT_KIND = {
  before: 'Before photos',
  after: 'After photos',
  extra: 'Staff documents',
} as const;
export type AttachmentKind = keyof typeof ATTACHMENT_KIND;

export const LINK_KIND = {
  duplicate: 'Duplicate',
  related: 'Related',
  blocked_by: 'Blocked by',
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

/* Ticket action keys; the ACTIONS table itself is in entities/ticket/model/actions.ts */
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

/* Technician status buttons: New → In progress → Done, plus Cancel */
export const EXEC_STEPS = [
  { key: 'assigned', label: 'New', icon: 'inbox', of: STATUS_GROUP.readyToStart },
  { key: 'in_progress', label: 'In progress', icon: 'play', of: ['in_progress'] },
  { key: 'done', label: 'Done', icon: 'check', of: STATUS_GROUP.finished },
  { key: 'cancelled', label: 'Cancel', icon: 'ban', of: ['cancelled'] },
] as const satisfies readonly {
  key: Status;
  label: string;
  icon: string;
  of: readonly Status[];
}[];

export const EXEC_MOVES = ['start', 'complete', 'exec_cancel'] as const;
export type ExecMove = (typeof EXEC_MOVES)[number];
