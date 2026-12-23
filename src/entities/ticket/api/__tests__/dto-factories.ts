import type { HistoryEventDto, TicketDetailDto, TicketListDto } from '@/shared/api';

export const makeListDto = (over: Partial<TicketListDto> = {}): TicketListDto => ({
  id: 1,
  number: 'T-1',
  title: 'Leaking faucet',
  status: 'new',
  priority: 'normal',
  category: null,
  location: 5,
  applicant: { id: 10, email: 'a@x.example', full_name: 'Anna' },
  assignee: null,
  created_at: '2026-12-18T09:00:00Z',
  reaction_due_at: null,
  due_at: null,
  reacted_at: null,
  is_overdue: false,
  is_reaction_overdue: false,
  ...over,
});

export const makeDetailDto = (over: Partial<TicketDetailDto> = {}): TicketDetailDto => ({
  ...makeListDto(),
  description: 'Detailed description',
  rating: null,
  reopen_count: 0,
  completed_at: null,
  closed_at: null,
  updated_at: '2026-12-18T10:00:00Z',
  comments: [
    {
      id: 7,
      author: { id: 11, email: 'b@x.example', full_name: 'Ben' },
      text: 'Accepted',
      is_internal: false,
      created_at: '2026-12-18T09:30:00Z',
    },
  ],
  attachments: [],
  links: [],
  ...over,
});

export const makeEventDto = (over: Partial<HistoryEventDto> = {}): HistoryEventDto => ({
  id: 1,
  created_at: '2026-12-18T09:00:00Z',
  actor: { id: 10, email: 'a@x.example', full_name: 'Anna' },
  action: 'status_changed',
  old_value: 'New',
  new_value: 'In progress',
  comment: null,
  is_internal: false,
  ...over,
});
