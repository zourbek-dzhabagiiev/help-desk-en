import { useNavigate } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { Menu } from '@/components/Menu';
import type { Me } from '@/domain/types';
import { useMenuAnchor } from '@/hooks/use-menu-anchor';
import { NavItemLink } from './NavItemLink';
import { Pill } from '@/components/Pill';
import { isCurrent, splitForTabBar, visibleNav } from './nav';
import { usePendingUsers } from './use-pending-users';

interface TabBarProps {
  me: Me;
  current: string;
}

/* Нижняя панель телефона: основные разделы и кнопка «Ещё» с остальными */
export function TabBar({ me, current }: TabBarProps) {
  const navigate = useNavigate();
  const pending = usePendingUsers();
  const { anchor, toggle, close } = useMenuAnchor();
  const { tabs, extra } = splitForTabBar(visibleNav(me));
  const extraCurrent = extra.some(n => isCurrent(n.path, current));

  return (
    <nav className="tabbar" aria-label="Разделы">
      {tabs.map(item => (
        <NavItemLink
          key={item.path}
          item={item}
          current={isCurrent(item.path, current)}
          pill="tab-pill"
        />
      ))}
      {extra.length > 0 && (
        <button
          type="button"
          className={extraCurrent ? 'nav on' : 'nav'}
          aria-haspopup="menu"
          aria-expanded={anchor !== null}
          onClick={toggle}
        >
          {extraCurrent && <Pill name="tab-pill" />}
          <Icon name="ellipsis" />
          <span>Ещё</span>
          {pending > 0 && extra.some(n => n.path === '/users') && (
            <span className="dot" aria-hidden="true" />
          )}
        </button>
      )}
      {anchor && (
        <Menu
          anchor={anchor}
          onClose={close}
          items={extra.map(n => ({
            label: n.label,
            icon: n.icon,
            badge: n.path === '/users' ? pending : undefined,
            current: current.startsWith(n.path),
            onSelect: () => void navigate(n.path),
          }))}
        />
      )}
    </nav>
  );
}
