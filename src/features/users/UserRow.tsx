import { Avatar } from '@/components/Avatar';
import { ROLES } from '@/domain/constants/roles';
import type { User } from '@/domain/types';
import { visibleRoles } from '@/domain/user-roles';
import type { UserAction } from './actions';

const STATUS_TAG = {
  active: { cls: 'tag ok', text: 'Активен' },
  pending_approval: { cls: 'tag warn', text: 'Ждёт подтверждения' },
  blocked: { cls: 'tag bad', text: 'Заблокирован' },
} as const;

interface UserRowProps {
  user: User;
  isMe: boolean;
  tickets: number;
  /* null — столбца действий нет (не администратор) */
  actions: UserAction[] | null;
  onAction: (action: UserAction) => void;
}

function RowActions({
  user,
  actions,
  onAction,
}: Pick<UserRowProps, 'user' | 'actions' | 'onAction'>) {
  if (actions?.includes('approve'))
    return (
      <button type="button" className="btn sm pri" onClick={() => onAction('approve')}>
        Подтвердить
        <span className="sr-only"> {user.name}</span>
      </button>
    );
  if (user.status === 'blocked' && actions)
    return <span className="small muted">Разблокировка — в админке</span>;
  if (!actions?.length) return null;
  return (
    <>
      <button type="button" className="btn sm" onClick={() => onAction('roles')}>
        Роли<span className="sr-only"> {user.name}</span>
      </button>{' '}
      <button type="button" className="btn sm danger" onClick={() => onAction('block')}>
        Заблокировать<span className="sr-only"> {user.name}</span>
      </button>
    </>
  );
}

export function UserRow({ user, isMe, tickets, actions, onAction }: UserRowProps) {
  const tag = STATUS_TAG[user.status];
  return (
    <tr>
      <td className="c-main">
        <span className="who">
          <Avatar name={user.name} />
          <span style={{ display: 'grid' }}>
            <b>
              {user.name}
              {isMe && <span className="muted"> (вы)</span>}
            </b>
            <span className="muted">{user.email}</span>
          </span>
        </span>
      </td>
      <td>
        <span className="row-flex" style={{ gap: 4 }}>
          {visibleRoles(user.roles).map(r => (
            <span key={r} className="tag">
              {ROLES[r]}
            </span>
          ))}
        </span>
      </td>
      <td>
        <span className={tag.cls}>{tag.text}</span>
      </td>
      <td className="hide-m num">{tickets}</td>
      {actions && (
        <td className="r">
          {!isMe && <RowActions user={user} actions={actions} onAction={onAction} />}
        </td>
      )}
    </tr>
  );
}
