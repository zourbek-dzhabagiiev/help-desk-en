import { useNavigate } from 'react-router-dom';
import { Avatar, Menu, type MenuEntry } from '@/shared/ui';
import { ROLES } from '@/shared/config';
import { primaryRole } from '@/entities/user';
import { type Me, useSession } from '@/shared/auth';
import { useMediaQuery } from '@/shared/lib/hooks';
import { useUiPrefs } from '@/shared/lib/ui-prefs';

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
