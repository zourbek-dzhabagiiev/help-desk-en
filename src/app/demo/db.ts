import type { NotificationPrefsDto } from '@/shared/api';
import type {
  HistoryAction,
  NotificationType,
  Priority,
  Role,
  UserStatus,
  Status,
  AttachmentKind,
  LinkKind,
} from '@/shared/config';

export interface DbUser {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  roles: Role[];
  status: UserStatus;
  prefs: NotificationPrefsDto;
}

export interface DbComment {
  id: number;
  authorId: number;
  text: string;
  is_internal: boolean;
  created_at: string;
}

export interface DbFile {
  id: number;
  kind: AttachmentKind;
  name: string;
  size: number;
  type: string;
  authorId: number;
  created_at: string;
}

export interface DbEvent {
  id: number;
  created_at: string;
  actorId: number | null;
  action: HistoryAction;
  field: string | null;
  old_value: string | null;
  new_value: string | null;
  comment: string | null;
  is_internal: boolean;
}

export interface DbTicket {
  id: number;
  number: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  category: number | null;
  location: number;
  location_detail: string;
  applicant: number;
  assignee: number | null;
  created_at: string;
  reaction_due_at: string;
  due_at: string;
  reacted_at: string | null;
  assigned_at: string | null;
  completed_at: string | null;
  closed_at: string | null;
  updated_at: string;
  resolution: string;
  rating: number | null;
  reopen_count: number;
  cancel_reason: string;
  comments: DbComment[];
  files: DbFile[];
  links: { id: number; target: number; kind: LinkKind }[];
  events: DbEvent[];
  transitions: { to_status: Status; comment: string; created_at: string }[];
}

export interface DbNotification {
  id: number;
  userId: number;
  type: NotificationType;
  ticket: number;
  actor_name: string;
  created_at: string;
  is_read: boolean;
}

export interface Db {
  users: DbUser[];
  tickets: DbTicket[];
  notifications: DbNotification[];
  lastId: number;
}

export const nextId = (db: Db): number => ++db.lastId;

/* Tickets are numbered apart from other records so that the numbers stay consecutive */
export const nextTicketId = (db: Db): number =>
  db.tickets.reduce((max, t) => Math.max(max, t.id), 0) + 1;
