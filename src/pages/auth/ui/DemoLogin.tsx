import { Avatar } from '@/shared/ui/Avatar';
import { IS_DEMO } from '@/shared/config/api';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/shared/config/demo-accounts';
import { firstName } from '@/shared/lib/format/format';

interface DemoLoginProps {
  disabled: boolean;
  onPick: (email: string, password: string) => void;
}

export function DemoLogin({ disabled, onPick }: DemoLoginProps) {
  if (!IS_DEMO) return null;
  return (
    <div className="auth-demo">
      <span>Демо-вход</span>
      <div className="demo">
        {DEMO_ACCOUNTS.map(u => (
          <button
            key={u.email}
            type="button"
            title={u.name}
            disabled={disabled}
            onClick={() => onPick(u.email, DEMO_PASSWORD)}
          >
            <Avatar name={u.name} />
            <b>{u.role}</b>
            <small>{firstName(u)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
