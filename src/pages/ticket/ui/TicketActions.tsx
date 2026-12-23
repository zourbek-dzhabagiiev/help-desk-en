import { Icon, Menu, type MenuEntry, type IconName, useToast } from '@/shared/ui';
import type { TicketAction } from '@/entities/ticket';
import { useMenuAnchor } from '@/shared/lib/hooks';
import { MobileBar } from './MobileBar';
import type { TicketActionsControl } from '../model/use-ticket-actions';
import { ActionButton } from './ActionButton';
import { splitActions } from '../model/ticket-view';

interface TicketActionsProps {
  actions: readonly TicketAction[];
  control: TicketActionsControl;
}

/* Dangerous actions are separated from the rest by a line */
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
      () => toast('Link copied'),
      () => toast(location.href),
    );
  };
}

/* Buttons to the right of the heading: link, primary actions and the “More” menu */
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
        aria-label="Copy the ticket link"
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
          More
        </button>
      )}
      {anchor && <Menu anchor={anchor} items={menuItems(rest, control.run)} onClose={close} />}
      {primary.length > 0 && <MobileBar>{buttons}</MobileBar>}
    </>
  );
}
