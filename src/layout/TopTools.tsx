import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { can } from '@/entities/user/model/roles';
import { plural } from '@/shared/lib/format/format';
import type { Me } from '@/shared/auth/user';
import { useUnreadCount } from '@/shared/api/notifications/queries';
import { MeButton } from './MeButton';
import { ThemeToggle } from '@/shared/ui/ThemeToggle';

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
