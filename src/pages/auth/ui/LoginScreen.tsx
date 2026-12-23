import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui';
import { useSession } from '@/shared/auth';
import { AuthLayout } from './AuthLayout';
import { DemoLogin } from './DemoLogin';
import { LoginForm } from './LoginForm';
import { useLogin } from '../model/use-login';

export function LoginScreen() {
  const { notice } = useSession();
  const { busy, error, signIn } = useLogin();
  return (
    <AuthLayout title="Sign in">
      <h2 className="auth-title">Sign in</h2>
      {notice ? (
        <p className="note warn" role="alert">
          <Icon name="clock" />
          <span>{notice}</span>
        </p>
      ) : null}
      <LoginForm busy={busy} error={error} onSubmit={signIn} />
      <p className="small muted">
        No account? <Link to="/register">Sign up</Link>
      </p>
      <DemoLogin disabled={busy} onPick={signIn} />
    </AuthLayout>
  );
}
