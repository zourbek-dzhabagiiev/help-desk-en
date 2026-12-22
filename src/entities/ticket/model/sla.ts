import { MS } from '@/shared/config/limits';
import { isActive, isAwaitingAssignee, isFinished } from '@/shared/config/statuses';
import { formatDuration } from '@/shared/lib/format/format';
import { can, isApplicant, type ViewerOrNull } from '@/entities/user/model/roles';
import type { Ticket } from './ticket';
import type { User } from '@/shared/auth/user';
import type { UserId } from '@/shared/config/ids';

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
      ? { state: 'met', cls: 'ok', text: 'Вовремя', due }
      : { state: 'missed', cls: 'bad', text: `С опозданием на ${formatDuration(late)}`, due };
  }
  if (!live) return { state: 'off', cls: '', text: '—', due };
  const left = d - Date.now();
  const window = d - Date.parse(start);
  if (left < 0)
    return { state: 'over', cls: 'bad', text: `Просрочено на ${formatDuration(left)}`, due };
  return {
    state: 'run',
    cls: left < Math.min(MS.hour, window * 0.25) ? 'warn' : 'ok',
    text: `Осталось ${formatDuration(left)}`,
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

/* ближайший срок для списков: то, что сейчас горит */
export function dueLine(t: SlaTicket): DueLine {
  const s = slaOf(t);
  if (isAwaitingAssignee(t) && s.reaction.state !== 'off') return { ...s.reaction, k: 'Реакция' };
  if (isActive(t)) return { ...s.exec, k: 'Выполнение' };
  if (t.status === 'done') return { cls: 'calm', text: 'Ждёт оценки', k: '' };
  if (t.status === 'closed') {
    if (!t.completed_at) return { cls: 'calm', text: 'Закрыта', k: '' };
    const missed = s.exec.state === 'missed';
    return {
      cls: missed ? 'bad' : 'calm',
      text: missed ? 'Закрыта с опозданием' : 'Закрыта вовремя',
      k: '',
    };
  }
  return { cls: 'calm', text: 'Отменена', k: '' };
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
  /* заявителю исполнитель показывается по роли, без имени, как и в ответах API */
  const assignee = t.assignee && isApplicant(me) ? { name: 'Исполнитель' } : findUser(t.assignee);
  const isMyTurn = !!me && t.assignee === me.id;
  switch (t.status) {
    case 'new':
    case 'reopened':
      return { what: 'Назначить исполнителя', who: 'Администратор', mine: can.assign(me) };
    case 'assigned':
      return { what: 'Взять в работу', who: assignee?.name, mine: isMyTurn };
    case 'in_progress':
      return { what: 'Выполнить работы', who: assignee?.name, mine: isMyTurn };
    case 'done':
      return {
        what: 'Работы выполнены, проверить и закрыть',
        who: 'Администратор',
        mine: can.assign(me),
      };
    case 'closed':
      return {
        what: t.rating ? `Закрыта с оценкой ${t.rating} из 5` : 'Заявка закрыта',
        who: '',
        mine: false,
      };
    default:
      return { what: 'Заявка отменена', who: '', mine: false };
  }
}
