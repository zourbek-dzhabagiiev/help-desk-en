import type { Ticket } from '@/entities/ticket/model/ticket';
import { CompleteDialog } from '../actions/CompleteDialog';
import { ReasonDialog } from '../actions/ReasonDialog';
import type { DialogMove } from './exec-copy';

export interface PendingMove {
  ticket: Ticket;
  move: DialogMove;
}

interface ExecMoveDialogProps extends PendingMove {
  onClose: () => void;
}

/* «Готово» просит комментарий и фото «после», «Отмена» — причину */
export function ExecMoveDialog({ ticket, move, onClose }: ExecMoveDialogProps) {
  return move === 'complete' ? (
    <CompleteDialog ticket={ticket} byExecutor onClose={onClose} />
  ) : (
    <ReasonDialog ticket={ticket} kind="exec_cancel" onClose={onClose} />
  );
}
