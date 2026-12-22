import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/shared/ui/toast-context';
import { canSee } from '@/entities/ticket/model/permissions';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useSession } from '@/shared/auth/use-session';

/* После успешного действия: тост и, если заявка ушла из видимости (исполнитель вернул её
   администратору), возврат со страницы заявки к списку. В самом списке остаёмся на месте. */
export function useFinishAction(): (message: string, fresh: Ticket) => void {
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { me } = useSession();
  return (message, fresh) => {
    toast(message);
    if (me && !canSee(fresh, me) && pathname.startsWith('/t/')) void navigate('/tickets');
  };
}
