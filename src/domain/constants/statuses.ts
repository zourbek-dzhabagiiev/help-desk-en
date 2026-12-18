export const STATUS = {
  new: 'Новая',
  assigned: 'Назначена',
  in_progress: 'В работе',
  done: 'Выполнена',
  reopened: 'Переоткрыта',
  closed: 'Закрыта',
  cancelled: 'Отменена',
} as const;

export type Status = keyof typeof STATUS;

export const STEPS = [
  'new',
  'assigned',
  'in_progress',
  'done',
  'closed',
] as const satisfies readonly Status[];

export const STATUS_GROUP = {
  awaitingAssignee: ['new', 'reopened'],
  readyToStart: ['assigned', 'reopened'],
  notStarted: ['new', 'assigned', 'reopened'],
  withExecutor: ['assigned', 'in_progress'],
  active: ['new', 'assigned', 'in_progress', 'reopened'],
  finished: ['done', 'closed'],
  terminal: ['closed', 'cancelled'],
} as const satisfies Record<string, readonly Status[]>;

export type StatusGroup = keyof typeof STATUS_GROUP;

interface HasStatus {
  status: Status;
}

export const isIn =
  (group: StatusGroup) =>
  (t: HasStatus): boolean =>
    (STATUS_GROUP[group] as readonly Status[]).includes(t.status);

export const isAwaitingAssignee = isIn('awaitingAssignee');
export const isReadyToStart = isIn('readyToStart');
export const isNotStarted = isIn('notStarted');
export const isWithExecutor = isIn('withExecutor');
export const isActive = isIn('active');
export const isFinished = isIn('finished');
export const isTerminal = isIn('terminal');
