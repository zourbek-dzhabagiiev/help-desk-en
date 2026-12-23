import type { Me, User } from '@/shared/auth';
import type { UserId } from '@/shared/config';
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
            <th scope="col">User</th>
            <th scope="col">Roles</th>
            <th scope="col">Status</th>
            <th scope="col" className="hide-m">
              Tickets
            </th>
            {isAdmin && (
              <th scope="col">
                <span className="sr-only">Actions</span>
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
