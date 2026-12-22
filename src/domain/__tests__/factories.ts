import type { Me } from '@/shared/auth/user';
import type { Ticket } from '../types';

export const NOW = new Date(2026, 11, 18, 12, 0, 0);

export const hoursFromNow = (h: number): string =>
  new Date(NOW.getTime() + h * 3600e3).toISOString();

export function makeTicket(over: Partial<Ticket> = {}): Ticket {
  return {
    id: 1,
    number: 'T-1',
    title: 'Заявка',
    status: 'new',
    priority: 'normal',
    category: 1,
    location: 1,
    location_detail: '',
    applicant: 10,
    assignee: null,
    created_at: hoursFromNow(-2),
    reaction_due_at: hoursFromNow(2),
    due_at: hoursFromNow(22),
    reacted_at: null,
    is_overdue: false,
    is_reaction_overdue: false,
    detail: true,
    description: '',
    resolution: '',
    rating: null,
    rating_comment: '',
    reopen_count: 0,
    cancel_reason: '',
    started_at: null,
    completed_at: null,
    closed_at: null,
    comments: [],
    attachments: [],
    links: [],
    history: [],
    ...over,
  };
}

export const makeMe = (roles: Me['roles'], id: Me['id'] = 10): Me => ({
  id,
  name: 'Пользователь',
  email: 'u@example.com',
  phone: '',
  roles,
  status: 'active',
});
