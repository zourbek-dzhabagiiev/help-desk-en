import { Icon } from '@/shared/ui/Icon';
import { useSession } from '@/shared/auth/use-session';
import { StatePanel } from '@/shared/ui/state-views';

/* Вход сохранён, но проверить его не вышло: предлагаем повторить, а не выкидываем на форму входа */
export function RestoreError() {
  const { notice, retry, logout } = useSession();
  return (
    <StatePanel icon="circle-alert" title="Не получилось открыть Campus Desk" text={notice} alert>
      <div className="row-flex">
        <button type="button" className="btn pri" onClick={retry}>
          <Icon name="refresh-cw" />
          Повторить
        </button>
        <button type="button" className="btn" onClick={() => void logout()}>
          Выйти
        </button>
      </div>
    </StatePanel>
  );
}
