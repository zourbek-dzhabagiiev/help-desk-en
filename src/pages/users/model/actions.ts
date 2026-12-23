import { isAdmin } from '@/entities/user';
import type { Me, User } from '@/shared/auth';

export type UserAction = 'approve' | 'roles' | 'block';

/* What the administrator can do with an account. Their own is left alone, so they don’t lose
   their rights; the API has no unblocking. */
export function userActions(viewer: Me | null, target: User): UserAction[] {
  if (!isAdmin(viewer) || viewer?.id === target.id) return [];
  if (target.status === 'pending_approval') return ['approve'];
  if (target.status === 'blocked') return [];
  return ['roles', 'block'];
}
