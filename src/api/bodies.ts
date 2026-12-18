import type { Priority } from '@/domain/constants/priority';
import type { Role } from '@/domain/constants/roles';
import type { LinkKind } from '@/domain/constants/tickets';
import type { TicketId } from '@/domain/types';

/* Тела запросов к серверу */

export interface RegisterBody {
  email: string;
  password: string;
  full_name?: string;
  phone?: string;
  [field: string]: unknown;
}

export interface CreateTicketBody {
  title: string;
  description: string;
  location: number;
  location_detail: string;
  category: number | null;
}

export type EditTicketBody = Partial<CreateTicketBody> & { priority?: Priority };

export interface AssignBody {
  assignee_id: number | string;
}
export interface CompleteBody {
  resolution: string;
}
export interface ReasonBody {
  reason: string;
}
export interface ConfirmBody {
  rating: number;
  comment: string;
}
export interface CommentBody {
  text: string;
  is_internal: boolean;
}
export interface LinkBody {
  target_id: TicketId;
  kind: LinkKind;
}

/* ---------- профиль и пользователи ---------- */
export interface ProfilePatchBody {
  full_name?: string;
  phone?: string;
}

export interface ApproveBody {
  role: Role;
}
export interface RoleBody {
  role: Role;
}
