import { isAdmin } from '@/domain/permissions';
import { useUsers } from '@/state/queries/users';
import { useSession } from '@/shared/auth/use-session';

/* Сколько аккаунтов ждёт подтверждения: счётчик в меню администратора */
export function usePendingUsers(): number {
  const { me } = useSession();
  const { data } = useUsers();
  if (!isAdmin(me) || !data) return 0;
  return data.filter(u => u.status === 'pending_approval').length;
}
