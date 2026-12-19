import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/icon-names';
import { useToast } from '@/components/toast-context';
import type { TicketAction } from '@/domain/actions';
import { splitActions } from './ticket-view';

interface TicketActionsProps {
  actions: readonly TicketAction[];
}

/* Кнопки справа от заголовка. Скопировать ссылку можно сразу; сами действия
   неактивны, пока к ним не подключены диалоги */
export function TicketActions({ actions }: TicketActionsProps) {
  const toast = useToast();
  const { primary, rest } = splitActions(actions);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Ссылка скопирована');
    } catch {
      toast(location.href);
    }
  };

  return (
    <>
      <button
        type="button"
        className="ibtn glass"
        aria-label="Скопировать ссылку на заявку"
        onClick={() => void copyLink()}
      >
        <Icon name="link" />
      </button>
      {primary.map(a => (
        <button
          key={`${a.key}-${a.label}`}
          type="button"
          className={`btn ${a.danger ? 'danger' : 'pri'}`}
          disabled
        >
          <Icon name={a.icon as IconName} />
          {a.label}
        </button>
      ))}
      {rest.length > 0 && (
        <button type="button" className="btn" aria-haspopup="menu" disabled>
          <Icon name="ellipsis" />
          Ещё
        </button>
      )}
    </>
  );
}
