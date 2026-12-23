import { Panel } from '@/shared/ui';
import type { Me } from '@/shared/auth';
import type { Ticket } from '@/entities/ticket';
import { ExecMoveDialog, ExecSteps, useExecMoves } from '@/features/ticket-actions';

/* The technician’s status buttons are the same as in the list: “In progress” acts at once, “Done” and “Cancel” open a dialog */
export function ExecPanel({ ticket, me }: { ticket: Ticket; me: Me }) {
  const moves = useExecMoves();
  return (
    <Panel label="Ticket status" pad className="xpanel">
      <span className="lbl">Status</span>
      <ExecSteps ticket={ticket} me={me} busy={moves.busy} compact={false} onMove={moves.onMove} />
      {moves.pending && <ExecMoveDialog {...moves.pending} onClose={moves.closeDialog} />}
    </Panel>
  );
}
