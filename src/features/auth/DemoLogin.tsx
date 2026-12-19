import { Avatar } from '@/components/Avatar';
import { firstName } from '@/domain/format';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './demo-accounts';

interface DemoLoginProps {
  disabled: boolean;
  onPick: (email: string, password: string) => void;
}

export function DemoLogin({ disabled, onPick }: DemoLoginProps) {
  if (DEMO_ACCOUNTS.length === 0) return null;
  return (
    <div className="auth-demo">
      <span>Демо-вход на тестовом стенде</span>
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
