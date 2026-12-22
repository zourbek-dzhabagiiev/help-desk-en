import { Link } from 'react-router-dom';
import type { Me } from '@/shared/auth/user';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { MeButton } from './MeButton';
import { NavItemLink } from './NavItemLink';
import { isCurrent, visibleNav } from './nav';
import { usePendingUsers } from './use-pending-users';

interface SidebarProps {
  me: Me;
  /* Раздел меню, который сейчас подсвечен */
  current: string;
}

export function Sidebar({ me, current }: SidebarProps) {
  const pending = usePendingUsers();
  return (
    <aside className="rail" aria-label="Разделы" id="rail">
      <Link className="brand" to="/">
        <BrandLogo />
        <span className="brand-t">
          <b>Campus Desk</b>
          <small>Служба кампуса</small>
          <span className="sr-only">, на главную</span>
        </span>
      </Link>
      <nav className="navs" aria-label="Основные разделы">
        {visibleNav(me).map(item => (
          <NavItemLink
            key={item.path}
            item={item}
            current={isCurrent(item.path, current)}
            pill="nav-pill"
            badge={item.path === '/users' ? pending : undefined}
          />
        ))}
      </nav>
      <div className="rail-foot">
        <MeButton me={me} variant="card" />
      </div>
    </aside>
  );
}
