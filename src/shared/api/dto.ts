import type {
  AttachmentKind,
  LinkKind,
  HistoryAction,
  NotificationType,
  Building,
  Zone,
  Priority,
  Role,
  UserStatus,
  Status,
} from '@/shared/config';
import type {
  ReportCategoryRow,
  ReportExecutorRow,
  ReportLocationRow,
  ReportSla,
  ReportSummary,
} from './reports-model';

/* Server responses as is (snake_case). Mappers turn them into models. */

/* A page of a list */
export interface Page<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/* Problem Details (RFC 7807) */
export interface ProblemDetails {
  status?: number;
  code?: string;
  detail?: string;
  errors?: Record<string, string | string[]> | null;
}

/* ---------- users ---------- */
export interface UserDto {
  id: number;
  email: string;
  full_name?: string | null;
  phone?: string | null;
  role_codes?: Role[];
  status: UserStatus;
}

/* Nested user: a staff requester has no id */
export interface UserRefDto {
  id?: number | null;
  email?: string;
  full_name?: string | null;
  phone?: string | null;
  role_codes?: Role[];
  status?: UserStatus;
}

export interface LoginResponseDto {
  access: string;
  refresh: string;
  user: UserDto;
}

export interface RefreshResponseDto {
  access: string;
  refresh?: string;
}

export interface ConsentDto {
  [field: string]: unknown;
}

/* ---------- reference data ---------- */
export interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  is_active?: boolean;
}

export interface LocationDto {
  id: number;
  building: Building;
  floor: number;
  zone: Zone;
  name: string;
  is_active?: boolean;
}

/* ---------- tickets ---------- */
export interface CommentDto {
  id: number;
  author: UserRefDto | null;
  text: string;
  is_internal: boolean;
  created_at: string;
}

export interface AttachmentDto {
  id: number;
  kind: AttachmentKind;
  original_name: string;
  size: number;
  content_type: string;
  uploaded_by: UserRefDto | null;
  created_at: string;
  download_url: string;
}

export interface TicketLinkDto {
  id: number;
  target: number;
  kind: LinkKind;
  target_number: string;
  target_title: string;
}

export interface TicketStatusHistoryDto {
  to_status?: Status;
  comment?: string;
  created_at: string;
}

export interface TicketListDto {
  id: number;
  number: string;
  title: string;
  status: Status;
  priority: Priority;
  category: number | null;
  category_name?: string;
  location: number;
  location_name?: string;
  location_detail?: string;
  applicant: UserRefDto | null;
  assignee: UserRefDto | null;
  created_at: string;
  reaction_due_at: string | null;
  due_at: string | null;
  reacted_at: string | null;
  is_overdue: boolean;
  is_reaction_overdue: boolean;
}

/* Ticket details: the list fields plus everything below */
export interface TicketDetailDto extends TicketListDto {
  description: string;
  resolution?: string;
  rating: number | null;
  reopen_count: number;
  cancel_reason?: string;
  assigned_at?: string | null;
  completed_at: string | null;
  closed_at: string | null;
  updated_at: string;
  comments: CommentDto[];
  attachments: AttachmentDto[];
  links: TicketLinkDto[];
  history?: TicketStatusHistoryDto[];
}

export interface HistoryEventDto {
  id: number;
  created_at: string;
  actor: UserRefDto | null;
  action: HistoryAction;
  field?: string | null;
  field_display?: string | null;
  old_value: string | null;
  new_value: string | null;
  comment: string | null;
  is_internal: boolean;
}

/* ---------- notifications ---------- */
export interface NotificationDto {
  id: number;
  type: NotificationType;
  ticket: number | null;
  ticket_number: string;
  title: string;
  body: string;
  actor_name: string;
  created_at: string;
  is_read: boolean;
}

export interface UnreadCountDto {
  unread: number;
}

export interface NotificationPrefsDto {
  email: boolean;
  email_disabled_types?: NotificationType[];
  quiet_mode: boolean;
  quiet_start?: string | null;
  quiet_end?: string | null;
}

/* ---------- reports ---------- */
export type ReportQuery = { date_from?: string };

export interface ReportsDto {
  summary: ReportSummary;
  sla: ReportSla;
  categories: ReportCategoryRow[];
  locations: ReportLocationRow[];
  executors: ReportExecutorRow[];
}
