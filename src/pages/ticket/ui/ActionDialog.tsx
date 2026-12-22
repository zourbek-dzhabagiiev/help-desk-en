import type { ActionKey } from '@/shared/config/tickets';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import type { Refs } from '@/entities/ticket/model/refs';
import { AssignDialog } from '@/features/ticket-actions/ui/AssignDialog';
import { CompleteDialog } from '@/features/ticket-actions/ui/CompleteDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { EditDialog } from './EditDialog';
import { LinkDialog } from './LinkDialog';
import { ReasonDialog } from '@/features/ticket-actions/ui/ReasonDialog';

interface ActionDialogProps {
  action: ActionKey;
  ticket: Ticket;
  me: Me;
  refs: Refs;
  onClose: () => void;
}

/* Диалог выбранного действия. «Взять в работу» диалога не открывает */
export function ActionDialog({ action, ticket, me, refs, onClose }: ActionDialogProps) {
  switch (action) {
    case 'assign':
      return <AssignDialog ticket={ticket} refs={refs} onClose={onClose} />;
    case 'complete':
      return <CompleteDialog ticket={ticket} byExecutor={false} onClose={onClose} />;
    case 'confirm':
      return <ConfirmDialog ticket={ticket} onClose={onClose} />;
    case 'edit':
      return <EditDialog ticket={ticket} me={me} refs={refs} onClose={onClose} />;
    case 'link':
      return <LinkDialog ticket={ticket} onClose={onClose} />;
    case 'reject':
    case 'reopen':
    case 'cancel':
      return <ReasonDialog ticket={ticket} kind={action} onClose={onClose} />;
    case 'start':
      return null;
  }
}
