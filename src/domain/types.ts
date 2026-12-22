import type { TicketId, UserId, CategoryId } from '@/shared/config/ids';
import type { AttachmentKind, LinkKind } from '@/shared/config/tickets';
import type { HistoryAction } from '@/shared/config/notifications';
import type { Priority } from '@/shared/config/priority';
import type { Status } from '@/shared/config/statuses';
import type { Building, Zone } from '@/shared/config/campus';

/* Модели приложения — то, что получается из ответов API после мапперов (domain/mappers.ts). */

export interface Location {
  id: number;
  building: Building;
  floor: number;
  zone: Zone;
  name: string;
  active: boolean;
}

export interface Category {
  id: CategoryId;
  name: string;
  slug?: string;
  parent: CategoryId | null;
  active: boolean;
  icon?: string;
  virtual?: boolean;
}

export interface Attachment {
  id: number;
  kind: AttachmentKind;
  name: string;
  size: number;
  type: string;
  by: UserId | null;
  at: string;
  dl: string;
  url: string;
}

export interface Comment {
  id: number;
  author: UserId | null;
  text: string;
  internal: boolean;
  at: string;
}

export interface TicketLink {
  id: number;
  target: TicketId;
  kind: LinkKind;
  number: string;
  title: string;
}

export interface HistoryEvent {
  id: number;
  at: string;
  actor: UserId | null;
  action: HistoryAction;
  field: string | null;
  fieldCode: string | null;
  old: string | null;
  new: string | null;
  comment: string | null;
  internal: boolean;
  raw: true;
}

export interface Ticket {
  id: TicketId;
  number: string;
  title: string;
  status: Status;
  priority: Priority;
  category: CategoryId;
  category_name?: string;
  location: number;
  location_name?: string;
  location_detail: string;
  applicant: UserId | null;
  assignee: UserId | null;
  created_at: string;
  reaction_due_at: string | null;
  due_at: string | null;
  reacted_at: string | null;
  is_overdue: boolean;
  is_reaction_overdue: boolean;
  /* поля ниже полные только у загруженной карточки (detail === true) */
  detail: boolean;
  description: string;
  resolution: string;
  rating: number | null;
  rating_comment: string;
  reopen_count: number;
  cancel_reason: string;
  assigned_at?: string | null;
  started_at: string | null;
  completed_at: string | null;
  closed_at: string | null;
  updated_at?: string;
  comments: Comment[];
  attachments: Attachment[];
  links: TicketLink[];
  history: HistoryEvent[];
}
