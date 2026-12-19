import { BusyButton } from '@/components/BusyButton';
import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/icon-names';
import type { TicketAction } from '@/domain/actions';

interface ActionButtonProps {
  action: TicketAction;
  busy: boolean;
  /* Пока выполняется другое действие, остальные кнопки заблокированы */
  disabled: boolean;
  onRun: () => void;
}

/* data-a нужен стилям: на телефоне эти кнопки в шапке скрыты, их заменяет нижняя панель */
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
