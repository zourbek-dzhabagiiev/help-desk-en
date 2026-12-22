import type { Me, User } from '@/shared/auth/user';
import type { UserId } from '@/shared/config/ids';
import { userActions, type UserAction } from '../model/actions';
import { UserRow } from './UserRow';

interface UsersTableProps {
  users: readonly User[];
  me: Me;
  isAdmin: boolean;
  ticketCounts: ReadonlyMap<UserId, number>;
  onAction: (action: UserAction, user: User) => void;
}

export function UsersTable({ users, me, isAdmin, ticketCounts, onAction }: UsersTableProps) {
  return (
    <div className="tblw">
      <table className="tbl cards">
        <thead>
          <tr>
            <th scope="col">Пользователь</th>
            <th scope="col">Роли</th>
            <th scope="col">Статус</th>
            <th scope="col" className="hide-m">
              Заявок
            </th>
            {isAdmin && (
              <th scope="col">
                <span className="sr-only">Действия</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <UserRow
              key={user.id}
              user={user}
              isMe={user.id === me.id}
              tickets={ticketCounts.get(user.id) ?? 0}
              actions={isAdmin ? userActions(me, user) : null}
              onAction={action => onAction(action, user)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
