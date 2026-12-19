import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';

export function RegisterDone() {
  return (
    <div className="state auth-done">
      <Icon name="circle-check" size="l" />
      <h2>Заявка на доступ отправлена</h2>
      <p>
        Администратор подтвердит аккаунт и выдаст роль. После этого войдите со своей почтой и
        паролем.
      </p>
      <Link className="btn" to="/login">
        На страницу входа
      </Link>
    </div>
  );
}
