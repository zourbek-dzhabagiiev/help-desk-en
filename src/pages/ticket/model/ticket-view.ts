import { STATUS, STEPS, isActive, type Status } from '@/shared/config';
import type { NextStep, Sla, SlaPart, TicketAction, Ticket } from '@/entities/ticket';
import { isAdmin, isApplicant, isExecutor, type ViewerOrNull } from '@/entities/user';
import type { Me } from '@/shared/auth';

export interface StepView {
  status: Status;
  label: string;
  state: 'past' | 'cur' | 'next';
  at: string | null;
}

/* A reopened ticket sits on “Assigned”; a canceled one sits on no stage */
function currentStepIndex(status: Status): number {
  if (status === 'reopened') return 1;
  return STEPS.findIndex(s => s === status);
}

export function stepsView(t: Ticket): StepView[] {
  const current = currentStepIndex(t.status);
  const at: Record<(typeof STEPS)[number], string | null> = {
    new: t.created_at,
    assigned: t.assigned_at ?? null,
    in_progress: t.started_at,
    done: t.completed_at,
    closed: t.status === 'closed' ? t.closed_at : null,
  };
  return STEPS.map((status, i) => ({
    status,
    label: STATUS[status],
    state: i < current ? 'past' : i === current ? 'cur' : 'next',
    at: i <= current ? at[status] : null,
  }));
}

export interface SlaBoxView {
  label: string;
  part: SlaPart;
}

/* The requester sees no deadlines, the technician only resolution */
export function slaBoxes(sla: Sla, me: ViewerOrNull): SlaBoxView[] {
  if (isApplicant(me)) return [];
  const boxes: SlaBoxView[] = [{ label: 'Resolution', part: sla.exec }];
  if (isAdmin(me)) boxes.unshift({ label: 'Response', part: sla.reaction });
  return boxes.filter(({ part }) => part.state !== 'off' || part.due);
}

export const isSlaBreached = (sla: Sla): boolean =>
  sla.reaction.state === 'over' || sla.exec.state === 'over';

export const nextStepHeading = (t: Pick<Ticket, 'status'>): string =>
  isActive(t) || t.status === 'done' ? 'Next step' : 'Outcome';

/* The note under the step: whose turn, or the reason for a canceled ticket */
export function nextStepNote(step: NextStep, cancelReason: string): string | null {
  if (step.who) return step.mine ? 'Your turn' : `Waiting on: ${step.who}`;
  return cancelReason ? `Reason: ${cancelReason}` : null;
}

export const MAX_PRIMARY_ACTIONS = 2;

/* Primary actions go into the header, the rest into the “More” menu */
export function splitActions(actions: readonly TicketAction[]): {
  primary: TicketAction[];
  rest: TicketAction[];
} {
  const primary = actions.filter(a => a.primary).slice(0, MAX_PRIMARY_ACTIONS);
  return { primary, rest: actions.filter(a => !primary.includes(a)) };
}

/* The status panel is shown only to the technician of their own ticket */
export const showsExecPanel = (t: Pick<Ticket, 'assignee'>, me: Me): boolean =>
  isExecutor(me) && t.assignee === me.id;
