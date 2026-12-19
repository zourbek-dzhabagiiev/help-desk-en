import { Link } from 'react-router-dom';
import { Avatar } from '@/components/Avatar';
import { Panel } from '@/components/Panel';
import type { User } from '@/domain/types';

export function PendingPanel({ users }: { users: readonly User[] }) {
  return (
    <Panel title="Ждут подтверждения" count={users.length}>
      <div className="rows">
        {users.map(u => (
          <div key={u.id} className="rowi">
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Avatar name={u.name} />
              <span style={{ display: 'grid' }}>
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
