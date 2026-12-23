import { Avatar, Icon } from '@/shared/ui';
import { ROLES } from '@/shared/config';
import { primaryRole } from '@/entities/user';
import type { Me } from '@/shared/auth';
import { useMenuAnchor } from '@/shared/lib/hooks';
import { UserMenu } from './UserMenu';

interface MeButtonProps {
  me: Me;
  /* card: the card at the bottom of the sidebar; mini: the avatar in the header */
  variant: 'card' | 'mini';
}

export function MeButton({ me, variant }: MeButtonProps) {
  const { anchor, toggle, close } = useMenuAnchor();
  return (
    <>
      <button
        type="button"
        className={variant === 'card' ? 'me-card me-btn' : 'me-mini me-btn'}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={toggle}
      >
        <Avatar name={me.name} />
        {variant === 'mini' ? (
          <span className="sr-only">{me.name}, profile and settings</span>
        ) : (
          <>
            <span className="me-t">
              <b>{me.name}</b>
              <small>{ROLES[primaryRole(me)]}</small>
              <span className="sr-only">, profile and settings</span>
            </span>
            <Icon name="chevron-down" size="s" />
          </>
        )}
      </button>
      {anchor && <UserMenu me={me} anchor={anchor} onClose={close} />}
    </>
  );
}
