import { isActive, isAwaitingAssignee, isReadyToStart, isWithExecutor } from './statuses.js';

const hasStatus = status => t => t.status === status;
const isDone = hasStatus('done');
const canReopen = t => t.reopen_count < 1;
const isMine = (t, me) => t.applicant === me.id;

export const ACTIONS = [
  {
    role: 'applicant',
    when: (t, me) => isMine(t, me) && isDone(t),
    action: { key: 'confirm', label: 'Принять работу', icon: 'star', primary: true },
  },
  {
    role: 'applicant',
    when: (t, me) => isMine(t, me) && isDone(t) && canReopen(t),
    action: { key: 'reopen', label: 'Переоткрыть', icon: 'rotate-ccw' },
  },
  {
    role: 'admin',
    when: isAwaitingAssignee,
    action: { key: 'assign', label: 'Назначить исполнителя', icon: 'user-plus', primary: true },
  },
  {
    role: 'admin',
    when: hasStatus('assigned'),
    action: { key: 'assign', label: 'Переназначить', icon: 'user-plus' },
  },
  {
    role: 'admin',
    when: t => t.assignee && isReadyToStart(t),
    action: { key: 'start', label: 'Взять в работу', icon: 'play', primary: true },
  },
  {
    role: 'admin',
    when: hasStatus('in_progress'),
    action: { key: 'complete', label: 'Завершить работы', icon: 'check', primary: true },
  },
  {
    role: 'admin',
    when: isDone,
    action: { key: 'confirm', label: 'Принять и оценить', icon: 'star', primary: true },
  },
  {
    role: 'admin',
    when: t => isDone(t) && canReopen(t),
    action: { key: 'reopen', label: 'Переоткрыть', icon: 'rotate-ccw' },
  },
  {
    role: 'admin',
    when: t => t.assignee && isWithExecutor(t),
    action: { key: 'reject', label: 'Отказаться от заявки', icon: 'arrow-left' },
  },
  {
    role: 'admin',
    when: isActive,
    action: { key: 'edit', label: 'Изменить заявку', icon: 'pencil' },
  },
  {
    role: 'admin',
    when: () => true,
    action: { key: 'link', label: 'Связать с заявкой', icon: 'link' },
  },
  {
    role: 'admin',
    when: isActive,
    action: { key: 'cancel', label: 'Отменить заявку', icon: 'ban', danger: true },
  },
];
