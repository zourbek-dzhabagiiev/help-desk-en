import { Link } from 'react-router-dom';
import type { Me } from '@/shared/auth';
import { BrandLogo } from '@/shared/ui';
import { MeButton } from './MeButton';
import { NavItemLink } from './NavItemLink';
import { isCurrent, visibleNav } from './nav';
import { usePendingUsers } from './use-pending-users';

interface SidebarProps {
  me: Me;
  /* The menu section currently highlighted */
  current: string;
}

export function Sidebar({ me, current }: SidebarProps) {
  const pending = usePendingUsers();
  return (
    <aside className="rail" aria-label="Sections" id="rail">
      <Link className="brand" to="/">
        <BrandLogo />
        <span className="brand-t">
          <b>Campus Desk</b>
          <small>Campus services</small>
          <span className="sr-only">, home</span>
        </span>
      </Link>
      <nav className="navs" aria-label="Main sections">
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
