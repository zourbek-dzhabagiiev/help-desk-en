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

/* Profile: who is signed in, view settings, and sign-out, all in one place */
export function UserMenu({ me, anchor, onClose }: UserMenuProps) {
  const navigate = useNavigate();
  const { logout } = useSession();
  const { prefs, toggleTheme } = useUiPrefs();
  const phone = useMediaQuery('(max-width: 760px)');
  const light = prefs.theme === 'light';

  const items: MenuEntry[] = [
    { label: 'Profile and settings', icon: 'user', onSelect: () => void navigate('/profile') },
    /* On desktop a header icon switches the theme; the phone header is too tight, so the item stays here */
    ...(phone
      ? [
          {
            label: light ? 'Dark theme' : 'Light theme',
            icon: light ? ('moon' as const) : ('sun' as const),
            onSelect: () => toggleTheme(),
          },
        ]
      : []),
    {
      label: 'Background and transparency',
      icon: 'image',
      onSelect: () => document.getElementById('wall')?.showPopover(),
    },
    'separator',
    { label: 'Sign out', icon: 'log-out', danger: true, onSelect: () => void logout() },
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
