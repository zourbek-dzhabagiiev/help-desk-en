import { STATUS, STEPS, isActive, type Status } from '@/shared/config/statuses';
import type { NextStep, Sla, SlaPart } from '@/entities/ticket/model/sla';
import type { TicketAction } from '@/entities/ticket/model/actions';
import { isAdmin, isApplicant, isExecutor, type ViewerOrNull } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';

export interface StepView {
  status: Status;
  label: string;
  state: 'past' | 'cur' | 'next';
  at: string | null;
}

/* Переоткрытая заявка стоит на «Назначена»; отменённая не стоит ни на одном этапе */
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

/* Заявителю сроки не показываем, исполнителю — только выполнение */
export function slaBoxes(sla: Sla, me: ViewerOrNull): SlaBoxView[] {
  if (isApplicant(me)) return [];
  const boxes: SlaBoxView[] = [{ label: 'Выполнение', part: sla.exec }];
  if (isAdmin(me)) boxes.unshift({ label: 'Реакция', part: sla.reaction });
  return boxes.filter(({ part }) => part.state !== 'off' || part.due);
}

export const isSlaBreached = (sla: Sla): boolean =>
  sla.reaction.state === 'over' || sla.exec.state === 'over';

export const nextStepHeading = (t: Pick<Ticket, 'status'>): string =>
  isActive(t) || t.status === 'done' ? 'Следующий шаг' : 'Итог';

/* Подпись под шагом: чей ход, а для отменённой заявки — причина */
export function nextStepNote(step: NextStep, cancelReason: string): string | null {
  if (step.who) return step.mine ? 'Ваш ход' : `Отвечает: ${step.who}`;
  return cancelReason ? `Причина: ${cancelReason}` : null;
}

export const MAX_PRIMARY_ACTIONS = 2;

/* Главные действия выносятся в шапку, остальные уходят в меню «Ещё» */
export function splitActions(actions: readonly TicketAction[]): {
  primary: TicketAction[];
  rest: TicketAction[];
} {
  const primary = actions.filter(a => a.primary).slice(0, MAX_PRIMARY_ACTIONS);
  return { primary, rest: actions.filter(a => !primary.includes(a)) };
}

/* Панель статуса показывается только исполнителю своей заявки */
export const showsExecPanel = (t: Pick<Ticket, 'assignee'>, me: Me): boolean =>
  isExecutor(me) && t.assignee === me.id;
