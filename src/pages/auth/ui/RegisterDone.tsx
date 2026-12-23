import { Link } from 'react-router-dom';
import { Icon } from '@/shared/ui';

export function RegisterDone() {
  return (
    <div className="state auth-done">
      <Icon name="circle-check" size="l" />
      <h2>Access request sent</h2>
      <p>
        The administrator will approve your account and give you a role. Then sign in with your
        email and password.
      </p>
      <Link className="btn" to="/login">
        Go to sign-in
      </Link>
    </div>
  );
}
