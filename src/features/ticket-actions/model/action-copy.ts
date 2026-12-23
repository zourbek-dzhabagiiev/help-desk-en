import type { IconName } from '@/shared/ui';

/* Dialogs with a single “reason” field: decline, reopen, cancel */
export type ReasonKey = 'reject' | 'reopen' | 'cancel' | 'exec_cancel';

export interface ReasonCopy {
  title: string;
  ok: string;
  okIcon?: IconName;
  cancel?: string;
  danger?: boolean;
  label: string;
  placeholder: string;
  hint: string;
  /* An empty string means the reason is optional */
  empty: string;
  maxLength: number;
  done: string;
}

export const REASON_COPY: Record<ReasonKey, ReasonCopy> = {
  reject: {
    title: 'Decline ticket',
    ok: 'Decline',
    danger: true,
    label: 'Why are you declining?',
    placeholder: 'For example: this needs a certified specialist',
    hint: 'The ticket goes back to the administrator, who will assign another technician.',
    empty: 'Write a reason so the administrator can find a replacement',
    maxLength: 1000,
    done: 'You declined the ticket',
  },
  /* A technician’s “Cancel” is a decline: the ticket goes back to the administrator */
  exec_cancel: {
    title: 'Return ticket',
    ok: 'Return to administrator',
    cancel: 'Keep ticket',
    danger: true,
    label: 'Why are you canceling?',
    placeholder: 'For example: needs a different specialist, or a part is missing',
    hint: 'The ticket leaves your list and goes back to the administrator as “New”. They’ll be notified.',
    empty: 'Write a reason so the administrator knows what happened',
    maxLength: 1000,
    done: 'Ticket returned to the administrator',
  },
  reopen: {
    title: 'Reopen ticket',
    ok: 'Reopen',
    label: 'What’s wrong?',
    placeholder: 'For example: the faucet is dripping again',
    hint: 'You can reopen a ticket only once. Deadlines start over.',
    empty: 'Describe what’s still wrong',
    maxLength: 1000,
    done: 'Ticket reopened',
  },
  cancel: {
    title: 'Cancel ticket?',
    ok: 'Cancel ticket',
    cancel: 'Keep ticket',
    danger: true,
    label: 'Reason (optional)',
    placeholder: 'For example: we fixed it ourselves',
    hint: 'A canceled ticket can’t be put back to work.',
    empty: '',
    maxLength: 1000,
    done: 'Ticket canceled',
  },
};
