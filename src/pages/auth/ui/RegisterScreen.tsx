import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from './AuthLayout';
import { RegisterDone } from './RegisterDone';
import { RegisterForm } from './RegisterForm';

export function RegisterScreen() {
  const [done, setDone] = useState(false);
  return (
    <AuthLayout title="Регистрация">
      {done ? (
        <RegisterDone />
      ) : (
        <>
          <h2 className="auth-title">Регистрация</h2>
          <p className="small muted">
            После регистрации администратор подтвердит доступ и выдаст роль.
          </p>
          <RegisterForm onDone={() => setDone(true)} />
          <p className="small muted">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
