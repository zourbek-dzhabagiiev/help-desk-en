import { Avatar } from '@/shared/ui';
import { ROLES } from '@/shared/config';
import type { User } from '@/shared/auth';
import { visibleRoles } from '@/entities/user';
import type { UserAction } from '../model/actions';

const STATUS_TAG = {
  active: { cls: 'tag ok', text: 'Active' },
  pending_approval: { cls: 'tag warn', text: 'Pending approval' },
  blocked: { cls: 'tag bad', text: 'Blocked' },
} as const;

interface UserRowProps {
  user: User;
  isMe: boolean;
  tickets: number;
  /* null means no actions column (not an administrator) */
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
        Approve
        <span className="sr-only"> {user.name}</span>
      </button>
    );
  if (user.status === 'blocked' && actions)
    return <span className="small muted">Unblocking isn’t available</span>;
  if (!actions?.length) return null;
  return (
    <>
      <button type="button" className="btn sm" onClick={() => onAction('roles')}>
        Roles<span className="sr-only"> {user.name}</span>
      </button>{' '}
      <button type="button" className="btn sm danger" onClick={() => onAction('block')}>
        Block<span className="sr-only"> {user.name}</span>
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
          <span className="d-grid">
            <b>
              {user.name}
              {isMe && <span className="muted"> (you)</span>}
            </b>
            <span className="muted">{user.email}</span>
          </span>
        </span>
      </td>
      <td>
        <span className="row-flex gap-4">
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
