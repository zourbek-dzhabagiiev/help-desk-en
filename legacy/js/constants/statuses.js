export const STATUS_GROUP = {
  awaitingAssignee: ['new', 'reopened'],
  readyToStart: ['assigned', 'reopened'],
  notStarted: ['new', 'assigned', 'reopened'],
  withExecutor: ['assigned', 'in_progress'],
  active: ['new', 'assigned', 'in_progress', 'reopened'],
  finished: ['done', 'closed'],
  terminal: ['closed', 'cancelled'],
};

export const isIn = group => t => STATUS_GROUP[group].includes(t.status);

export const isAwaitingAssignee = isIn('awaitingAssignee');
export const isReadyToStart = isIn('readyToStart');
export const isNotStarted = isIn('notStarted');
export const isWithExecutor = isIn('withExecutor');
export const isActive = isIn('active');
export const isFinished = isIn('finished');
export const isTerminal = isIn('terminal');
