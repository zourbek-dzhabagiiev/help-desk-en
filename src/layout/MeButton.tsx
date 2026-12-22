import { Avatar } from '@/shared/ui/Avatar';
import { Icon } from '@/shared/ui/Icon';
import { ROLES } from '@/shared/config/roles';
import { primaryRole } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import { useMenuAnchor } from '@/shared/lib/hooks/use-menu-anchor';
import { UserMenu } from './UserMenu';

interface MeButtonProps {
  me: Me;
  /* card — карточка внизу бокового меню, mini — аватар в шапке */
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
          <span className="sr-only">{me.name}, профиль и настройки</span>
        ) : (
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
