import { MS, isActive, isAwaitingAssignee, isFinished, type UserId } from '@/shared/config';
import { formatDuration } from '@/shared/lib/format';
import { can, isApplicant, type ViewerOrNull } from '@/entities/user/@x/ticket';
import type { Ticket } from './ticket';
import type { User } from '@/shared/auth';

export type SlaState = 'off' | 'met' | 'missed' | 'over' | 'run';
export type SlaTone = 'ok' | 'warn' | 'bad' | '';

export interface SlaPart {
  state: SlaState;
  cls?: SlaTone;
  text: string;
  due?: string;
}

export interface Sla {
  reaction: SlaPart;
  exec: SlaPart;
}

type SlaTicket = Pick<
  Ticket,
  | 'status'
  | 'history'
  | 'created_at'
  | 'reaction_due_at'
  | 'due_at'
  | 'reacted_at'
  | 'assigned_at'
  | 'completed_at'
>;

function slaPart(
  due: string | null,
  doneAt: string | null | undefined,
  start: string,
  live: boolean,
): SlaPart {
  if (!due) return { state: 'off', text: '—' };
  const d = Date.parse(due);
  if (doneAt) {
    const late = Date.parse(doneAt) - d;
    return late <= 0
      ? { state: 'met', cls: 'ok', text: 'On time', due }
      : { state: 'missed', cls: 'bad', text: `${formatDuration(late)} late`, due };
  }
  if (!live) return { state: 'off', cls: '', text: '—', due };
  const left = d - Date.now();
  const window = d - Date.parse(start);
  if (left < 0)
    return { state: 'over', cls: 'bad', text: `Overdue by ${formatDuration(left)}`, due };
  return {
    state: 'run',
    cls: left < Math.min(MS.hour, window * 0.25) ? 'warn' : 'ok',
    text: `${formatDuration(left)} left`,
    due,
  };
}

export function slaOf(t: SlaTicket): Sla {
  const live = isActive(t);
  const reacted = isAwaitingAssignee(t) ? null : t.reacted_at || t.assigned_at;
  const reopenedAt = t.history.filter(e => e.new === 'reopened').at(-1)?.at || t.created_at;
  return {
    reaction: slaPart(t.reaction_due_at, reacted, reopenedAt, live && !reacted),
    exec: slaPart(t.due_at, isFinished(t) ? t.completed_at : null, reopenedAt, live),
  };
}

export const isOverdue = (t: Pick<Ticket, 'status' | 'due_at'>): boolean =>
  isActive(t) && Date.parse(t.due_at ?? '') < Date.now();

export const isReactOverdue = (t: Pick<Ticket, 'status' | 'reaction_due_at'>): boolean =>
  isAwaitingAssignee(t) && Date.parse(t.reaction_due_at ?? '') < Date.now();

export interface DueLine {
  cls?: SlaTone | 'calm';
  text: string;
  k: string;
}

/* the nearest deadline for lists: whatever is most urgent now */
export function dueLine(t: SlaTicket): DueLine {
  const s = slaOf(t);
  if (isAwaitingAssignee(t) && s.reaction.state !== 'off') return { ...s.reaction, k: 'Response' };
  if (isActive(t)) return { ...s.exec, k: 'Resolution' };
  if (t.status === 'done') return { cls: 'calm', text: 'Awaiting rating', k: '' };
  if (t.status === 'closed') {
    if (!t.completed_at) return { cls: 'calm', text: 'Closed', k: '' };
    const missed = s.exec.state === 'missed';
    return {
      cls: missed ? 'bad' : 'calm',
      text: missed ? 'Closed late' : 'Closed on time',
      k: '',
    };
  }
  return { cls: 'calm', text: 'Canceled', k: '' };
}

export interface NextStep {
  what: string;
  who?: string;
  mine: boolean;
}

type StepTicket = Pick<Ticket, 'status' | 'assignee' | 'rating'>;

export function nextStep(
  t: StepTicket,
  me: ViewerOrNull,
  findUser: (id: UserId | null) => Pick<User, 'name'> | undefined,
): NextStep {
  /* requesters see the technician by role, without a name, same as in API responses */
  const assignee = t.assignee && isApplicant(me) ? { name: 'Technician' } : findUser(t.assignee);
  const isMyTurn = !!me && t.assignee === me.id;
  switch (t.status) {
    case 'new':
    case 'reopened':
      return { what: 'Assign technician', who: 'Administrator', mine: can.assign(me) };
    case 'assigned':
      return { what: 'Start work', who: assignee?.name, mine: isMyTurn };
    case 'in_progress':
      return { what: 'Do the work', who: assignee?.name, mine: isMyTurn };
    case 'done':
      return {
        what: 'Work is done, review and close',
        who: 'Administrator',
        mine: can.assign(me),
      };
    case 'closed':
      return {
        what: t.rating ? `Closed, rated ${t.rating} out of 5` : 'Ticket closed',
        who: '',
        mine: false,
      };
    default:
      return { what: 'Ticket canceled', who: '', mine: false };
  }
}
