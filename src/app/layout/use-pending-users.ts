import { isAdmin, useUsers } from '@/entities/user';
import { useSession } from '@/shared/auth';

/* Number of accounts pending approval: the counter in the administrator menu */
export function usePendingUsers(): number {
  const { me } = useSession();
  const { data } = useUsers();
  if (!isAdmin(me) || !data) return 0;
  return data.filter(u => u.status === 'pending_approval').length;
}
