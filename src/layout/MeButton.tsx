import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { ROLES } from '@/domain/constants/roles';
import { primaryRole } from '@/domain/permissions';
import type { Me } from '@/domain/types';
import { useMenuAnchor } from '@/hooks/use-menu-anchor';
import { UserMenu } from './UserMenu';

interface MeButtonProps {
  me: Me;
  /* card — карточка внизу бокового меню, mini — аватар в шапке */
  variant: 'card' | 'mini';
}

export function MeButton({ me, variant }: MeButtonProps) {
  const { anchor, toggle, close } = useMenuAnchor();
  const label = `${me.name} — профиль и настройки`;
  return (
    <>
      <button
        type="button"
        className={variant === 'card' ? 'me-card me-btn' : 'me-mini me-btn'}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        aria-label={variant === 'mini' ? label : undefined}
        onClick={toggle}
      >
        <Avatar name={me.name} />
        {variant === 'card' && (
          <>
            <span className="me-t">
              <b>{me.name}</b>
              <small>{ROLES[primaryRole(me)]}</small>
              <span className="sr-only">, профиль и настройки</span>
            </span>
            <Icon name="chevron-down" size="s" />
          </>
        )}
      </button>
      {anchor && <UserMenu me={me} anchor={anchor} onClose={close} />}
    </>
  );
}
