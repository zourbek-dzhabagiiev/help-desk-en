import { useLocation, useNavigate } from 'react-router-dom';
import { useToast } from '@/shared/ui';
import { canSee, type Ticket } from '@/entities/ticket';
import { useSession } from '@/shared/auth';

/* After a successful action: show a toast and, if the ticket is no longer visible to the user
   (a technician returned it), leave the ticket page for the list. In the list itself, stay put. */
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
