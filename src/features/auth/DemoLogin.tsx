import { Avatar } from '@/components/Avatar';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/config';
import { firstName } from '@/domain/format';

interface DemoAccount {
  email: string;
  name: string;
  role: string;
}

const accounts: readonly DemoAccount[] = DEMO_ACCOUNTS;

interface DemoLoginProps {
  disabled: boolean;
  onPick: (email: string, password: string) => void;
}

export function DemoLogin({ disabled, onPick }: DemoLoginProps) {
  if (accounts.length === 0) return null;
  return (
    <div className="auth-demo">
      <span>Демо-вход на тестовом стенде</span>
      <div className="demo">
        {accounts.map(u => (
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
