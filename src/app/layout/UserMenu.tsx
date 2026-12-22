import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/shared/ui/Avatar';
import { Menu, type MenuEntry } from '@/shared/ui/Menu';
import { ROLES } from '@/shared/config/roles';
import { primaryRole } from '@/entities/user/model/roles';
import type { Me } from '@/shared/auth/user';
import { useMediaQuery } from '@/shared/lib/hooks/use-media-query';
import { useSession } from '@/shared/auth/use-session';
import { useUiPrefs } from '@/shared/lib/ui-prefs/ui-prefs-context';

interface UserMenuProps {
  me: Me;
  anchor: HTMLElement;
  onClose: (refocus: boolean) => void;
}

/* Профиль: кто вошёл, настройки вида и выход — всё в одном месте */
export function UserMenu({ me, anchor, onClose }: UserMenuProps) {
  const navigate = useNavigate();
  const { logout } = useSession();
  const { prefs, toggleTheme } = useUiPrefs();
  const phone = useMediaQuery('(max-width: 760px)');
  const light = prefs.theme === 'light';

  const items: MenuEntry[] = [
    { label: 'Профиль и настройки', icon: 'user', onSelect: () => void navigate('/profile') },
    /* На компьютере тема переключается значком в шапке; на телефоне шапка тесная — пункт остаётся здесь */
    ...(phone
      ? [
          {
            label: light ? 'Тёмная тема' : 'Светлая тема',
            icon: light ? ('moon' as const) : ('sun' as const),
            onSelect: () => toggleTheme(),
          },
        ]
      : []),
    {
      label: 'Фон и прозрачность',
      icon: 'image',
      onSelect: () => document.getElementById('wall')?.showPopover(),
    },
    'separator',
    { label: 'Выйти', icon: 'log-out', danger: true, onSelect: () => void logout() },
  ];

  const head = (
    <>
      <div className="menu-head">
        <Avatar name={me.name} size="l" />
        <span>
          <b>{me.name}</b>
          <small>
            {ROLES[primaryRole(me)]} · {me.email}
          </small>
        </span>
      </div>
      <hr />
    </>
  );
  return <Menu anchor={anchor} items={items} head={head} onClose={onClose} />;
}
