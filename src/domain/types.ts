import type { AttachmentKind, LinkKind } from './constants/tickets';
import type { HistoryAction, NotificationType } from './constants/notifications';
import type { Priority } from './constants/priority';
import type { Role, UserStatus } from './constants/roles';
import type { Status } from './constants/statuses';
import type { Building, Zone } from './constants/campus';

/* Модели приложения — то, что получается из ответов API после мапперов (domain/mappers.ts). */

/* Заявителю служба приходит без id, поэтому её id строится по роли: 'role:Служба' */
export type UserId = number | string;
export type TicketId = number;
/* -1 — виртуальная категория «Другое» */
export type CategoryId = number;

export interface User {
  id: UserId;
  name: string;
  email: string;
  phone: string;
  roles: Role[];
  status: UserStatus;
  hidden?: boolean;
}

export interface NotificationPrefs {
  email: boolean;
  off: NotificationType[];
  quiet: boolean;
  qs: string;
  qe: string;
}

export interface Me extends User {
  prefs?: NotificationPrefs;
}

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

export interface AppNotification {
  id: number;
  user: UserId;
  type: NotificationType;
  ticket: TicketId | null;
  number: string;
  title: string;
  body: string;
  actor: string;
  at: string;
  read: boolean;
}

/* ---------- отчёты ---------- */
export interface ReportPeriodQuery {
  date_from?: string;
}

export interface ReportSummary {
  total: number;
  open: number;
  by_status: Partial<Record<Status, number>>;
  by_priority: Partial<Record<Priority, number>>;
  avg_rating: number | null;
  avg_resolution_hours: number | null;
}

export interface SlaBucket {
  total: number;
  on_time: number;
  on_time_percent: number | null;
}

export interface ReportSla {
  reaction: SlaBucket;
  completion: SlaBucket;
}

export interface ReportCategoryRow {
  category: string;
  tickets: number;
  overdue: number;
}

export interface ReportLocationRow {
  location: string;
  tickets: number;
}

export interface ReportExecutorRow {
  full_name: string | null;
  email: string;
  assigned: number;
  in_progress: number;
  closed: number;
  overdue: number;
  avg_rating: number | null;
}

export interface Reports {
  summary: ReportSummary;
  sla: ReportSla;
  cats: ReportCategoryRow[];
  locs: ReportLocationRow[];
  execs: ReportExecutorRow[];
}

/* ---------- настройки вида (localStorage 'desk.ui') ---------- */
export interface UiPrefs {
  bg: string;
  motion: 'on' | 'off';
  theme?: 'light' | 'dark';
  rail?: 'on' | 'off';
  transparency?: number;
  drafts: Record<string, unknown>;
}
