import { BusyButton, Icon, type IconName } from '@/shared/ui';
import type { TicketAction } from '@/entities/ticket';

interface ActionButtonProps {
  action: TicketAction;
  busy: boolean;
  /* While another action is running, the other buttons are disabled */
  disabled: boolean;
  onRun: () => void;
}

/* data-a is for styles: on a phone these header buttons are hidden and the bottom bar replaces them */
export function ActionButton({ action, busy, disabled, onRun }: ActionButtonProps) {
  return (
    <BusyButton
      className={`btn ${action.danger ? 'danger' : 'pri'}`}
      data-a={action.key}
      busy={busy}
      busyLabel={action.label}
      disabled={disabled}
      onClick={onRun}
    >
      <Icon name={action.icon as IconName} />
      {action.label}
    </BusyButton>
  );
}
