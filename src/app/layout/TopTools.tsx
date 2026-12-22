import { Link } from 'react-router-dom';
import { Icon, ThemeToggle } from '@/shared/ui';
import { can } from '@/entities/user';
import { plural } from '@/shared/lib/format';
import type { Me } from '@/shared/auth';
import { useUnreadCount } from '@/shared/api';
import { MeButton } from './MeButton';

function Bell({ active }: { active: boolean }) {
  const { data: unread = 0 } = useUnreadCount();
  return (
    <Link
      className={active ? 'ibtn bell on' : 'ibtn bell'}
      to="/notifications"
      aria-label={`Уведомления${unread ? `, ${unread} ${plural(unread, 'непрочитанное', 'непрочитанных', 'непрочитанных')}` : ''}`}
      title="Уведомления"
    >
      <Icon name="bell" />
      {unread > 0 && (
        <span className="badge" aria-hidden="true">
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Link>
  );
}

interface TopToolsProps {
  me: Me;
  current: string;
  /* Есть ли в шапке поиск, а значит и кнопка-лупа для телефона */
  searchable: boolean;
  onSearch: () => void;
}

export function TopTools({ me, current, searchable, onSearch }: TopToolsProps) {
  return (
    <div className="top-tools">
      {searchable && (
        <button type="button" className="ibtn" aria-label="Поиск заявки" onClick={onSearch}>
          <Icon name="search" />
        </button>
      )}
      <ThemeToggle />
      {can.notifications(me) && <Bell active={current.startsWith('/notifications')} />}
      <MeButton me={me} variant="mini" />
    </div>
  );
}
