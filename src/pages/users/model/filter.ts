import type { Ticket } from '@/entities/ticket';
import type { User } from '@/shared/auth';
import type { UserId } from '@/shared/config';

export const USER_TABS = ['all', 'pending', 'blocked'] as const;
export type UserTab = (typeof USER_TABS)[number];

export const TAB_LABEL: Readonly<Record<UserTab, string>> = {
  all: 'All',
  pending: 'Pending approval',
  blocked: 'Blocked',
};

const TAB_TEST: Readonly<Record<UserTab, (u: User) => boolean>> = {
  all: () => true,
  pending: u => u.status === 'pending_approval',
  blocked: u => u.status === 'blocked',
};

export const parseTab = (raw: string | null): UserTab => USER_TABS.find(t => t === raw) ?? 'all';

export const tabCount = (users: readonly User[], tab: UserTab): number =>
  users.filter(TAB_TEST[tab]).length;

/* Search by name and email ignoring case */
export function filterUsers(users: readonly User[], tab: UserTab, text: string): User[] {
  const needle = text.trim().toLowerCase();
  return users
    .filter(TAB_TEST[tab])
    .filter(u => !needle || `${u.name} ${u.email}`.toLowerCase().includes(needle));
}

/* Tickets where the person is the requester or the technician */
export function ticketCounts(
  tickets: readonly Pick<Ticket, 'applicant' | 'assignee'>[],
): ReadonlyMap<UserId, number> {
  const counts = new Map<UserId, number>();
  for (const t of tickets) {
    const ids = new Set([t.applicant, t.assignee]);
    for (const id of ids) if (id !== null) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}
