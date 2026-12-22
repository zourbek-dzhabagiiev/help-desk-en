import { Panel } from '@/shared/ui';
import type { Me } from '@/shared/auth';
import type { Ticket } from '@/entities/ticket';
import { ExecMoveDialog, ExecSteps, useExecMoves } from '@/features/ticket-actions';

/* Кнопки статуса исполнителя те же, что в списке: «В работе» сразу, «Готово» и «Отмена» через диалог */
export function ExecPanel({ ticket, me }: { ticket: Ticket; me: Me }) {
  const moves = useExecMoves();
  return (
    <Panel label="Статус заявки" pad className="xpanel">
      <span className="lbl">Статус</span>
      <ExecSteps ticket={ticket} me={me} busy={moves.busy} compact={false} onMove={moves.onMove} />
      {moves.pending && <ExecMoveDialog {...moves.pending} onClose={moves.closeDialog} />}
    </Panel>
  );
}
