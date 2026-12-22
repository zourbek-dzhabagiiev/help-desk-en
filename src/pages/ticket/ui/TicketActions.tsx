import { Icon } from '@/shared/ui/Icon';
import { Menu, type MenuEntry } from '@/shared/ui/Menu';
import type { IconName } from '@/shared/ui/icon-names';
import { useToast } from '@/shared/ui/toast-context';
import type { TicketAction } from '@/entities/ticket/model/actions';
import { useMenuAnchor } from '@/shared/lib/hooks/use-menu-anchor';
import { MobileBar } from '@/layout/MobileBar';
import type { TicketActionsControl } from '../model/use-ticket-actions';
import { ActionButton } from './ActionButton';
import { splitActions } from '../model/ticket-view';

interface TicketActionsProps {
  actions: readonly TicketAction[];
  control: TicketActionsControl;
}

/* Опасные действия отделяются от остальных чертой */
function menuItems(rest: readonly TicketAction[], run: TicketActionsControl['run']): MenuEntry[] {
  return rest.flatMap<MenuEntry>((a, i) => {
    const item: MenuEntry = {
      label: a.label,
      icon: a.icon as IconName,
      danger: a.danger,
      onSelect: () => run(a.key),
    };
    return a.danger && i > 0 ? ['separator', item] : [item];
  });
}

function useCopyLink(): () => void {
  const toast = useToast();
  return () => {
    navigator.clipboard.writeText(location.href).then(
      () => toast('Ссылка скопирована'),
      () => toast(location.href),
    );
  };
}

/* Кнопки справа от заголовка: ссылка, главные действия и меню «Ещё» */
export function TicketActions({ actions, control }: TicketActionsProps) {
  const copyLink = useCopyLink();
  const { anchor, toggle, close } = useMenuAnchor();
  const { primary, rest } = splitActions(actions);
  const busy = control.busyKey !== null;

  const buttons = primary.map(a => (
    <ActionButton
      key={`${a.key}-${a.label}`}
      action={a}
      busy={control.busyKey === a.key}
      disabled={busy}
      onRun={() => control.run(a.key)}
    />
  ));

  return (
    <>
      <button
        type="button"
        className="ibtn glass"
        aria-label="Скопировать ссылку на заявку"
        onClick={copyLink}
      >
        <Icon name="link" />
      </button>
      {buttons}
      {rest.length > 0 && (
        <button
          type="button"
          className="btn"
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          disabled={busy}
          onClick={toggle}
        >
          <Icon name="ellipsis" />
          Ещё
        </button>
      )}
      {anchor && <Menu anchor={anchor} items={menuItems(rest, control.run)} onClose={close} />}
      {primary.length > 0 && <MobileBar>{buttons}</MobileBar>}
    </>
  );
}
