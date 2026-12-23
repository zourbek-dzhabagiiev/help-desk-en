import { isAdmin, isApplicant, type ViewerOrNull } from '@/entities/user';

export interface ListColumns {
  /* The requester gets no priority or deadline: only the status */
  priority: boolean;
  due: boolean;
  assignee: boolean;
}

export function columnsFor(me: ViewerOrNull): ListColumns {
  const staff = !isApplicant(me);
  return { priority: staff, due: staff, assignee: isAdmin(me) };
}
