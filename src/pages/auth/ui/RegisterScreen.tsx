import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { RegisterDone } from './RegisterDone';
import { RegisterForm } from './RegisterForm';

export function RegisterScreen() {
  const [done, setDone] = useState(false);
  return (
    <AuthLayout title="Sign up">
      {done ? (
        <RegisterDone />
      ) : (
        <>
          <h2 className="auth-title">Sign up</h2>
          <p className="small muted">
            After you sign up, the administrator will approve your access and give you a role.
          </p>
          <RegisterForm onDone={() => setDone(true)} />
          <p className="small muted">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
