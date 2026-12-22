import { Link, useRouteError } from 'react-router-dom';
import { Icon } from '@/shared/ui/Icon';
import { ROLES, type Role } from '@/shared/config/roles';
import { primaryRole } from '@/domain/permissions';
import { useSession } from '@/shared/auth/use-session';
import { Page } from '@/shared/ui/page/Page';
import { StatePanel } from '@/shared/ui/state-views';

interface ForbiddenProps {
  /* Роли, которым раздел открыт: подсказываем, чья роль нужна */
  roles?: readonly Role[];
  title?: string;
  text?: string;
}

export function Forbidden({
  roles,
  title = 'У вас нет доступа к этому разделу',
  text,
}: ForbiddenProps) {
  const { me } = useSession();
  const need = roles?.map(r => ROLES[r].toLowerCase()).join(', ');
  const fallback = need
    ? `Раздел доступен ролям: ${need}. Ваша роль — ${ROLES[primaryRole(me)].toLowerCase()}. Если доступ нужен для работы, напишите администратору кампуса.`
    : 'Если доступ нужен для работы, напишите администратору кампуса.';
  return (
    <Page title="Нет доступа">
      <StatePanel icon="lock" title={title} text={text ?? fallback}>
        <Link className="btn pri" to="/">
          На обзор
        </Link>
      </StatePanel>
    </Page>
  );
}

/* Ошибка самого маршрута (до того, как отрисовалась оболочка): остаётся только перезагрузить страницу */
export function RouteError() {
  const error = useRouteError();
  const text = error instanceof Error ? error.message : 'Попробуйте обновить страницу.';
  return (
    <StatePanel icon="circle-alert" title="Не получилось открыть страницу" text={text} alert>
      <button type="button" className="btn pri" onClick={() => location.reload()}>
        <Icon name="refresh-cw" />
        Обновить
      </button>
    </StatePanel>
  );
}
