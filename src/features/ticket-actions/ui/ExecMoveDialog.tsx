import type { Ticket } from '@/entities/ticket';
import { CompleteDialog } from './CompleteDialog';
import { ReasonDialog } from './ReasonDialog';
import type { DialogMove } from '../model/exec-copy';

export interface PendingMove {
  ticket: Ticket;
  move: DialogMove;
}

interface ExecMoveDialogProps extends PendingMove {
  onClose: () => void;
}

/* “Done” asks for a comment and after photos, “Cancel” asks for a reason */
export function ExecMoveDialog({ ticket, move, onClose }: ExecMoveDialogProps) {
  return move === 'complete' ? (
    <CompleteDialog ticket={ticket} byExecutor onClose={onClose} />
  ) : (
    <ReasonDialog ticket={ticket} kind="exec_cancel" onClose={onClose} />
  );
}
