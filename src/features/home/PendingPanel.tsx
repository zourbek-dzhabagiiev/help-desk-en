import { Link } from 'react-router-dom';
import { Avatar } from '@/shared/ui/Avatar';
import { Panel } from '@/shared/ui/Panel';
import type { User } from '@/shared/auth/user';

export function PendingPanel({ users }: { users: readonly User[] }) {
  return (
    <Panel title="Ждут подтверждения" count={users.length}>
      <div className="rows">
        {users.map(u => (
          <div key={u.id} className="rowi">
            <span className="flex-center-10">
              <Avatar name={u.name} />
              <span className="d-grid">
                <span className="t">{u.name}</span>
                <span className="m">{u.email}</span>
              </span>
            </span>
            <span className="r">
              <Link className="btn sm" to="/users?tab=pending">
                Открыть<span className="sr-only"> заявку {u.name}</span>
              </Link>
            </span>
          </div>
        ))}
      </div>
    </Panel>
  );
}
