import type { ReactNode } from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/icon-names';
import { ROLES, type Role } from '@/domain/constants/roles';
import { primaryRole } from '@/domain/permissions';
import { useSession } from '@/state/use-session';
import { Page } from './Page';

interface StatePanelProps {
  icon: IconName;
  title: string;
  text: ReactNode;
  alert?: boolean;
  children?: ReactNode;
}

export function StatePanel({ icon, title, text, alert, children }: StatePanelProps) {
  return (
    <section className="panel state" role={alert ? 'alert' : undefined}>
      <Icon name={icon} size="l" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </section>
  );
}

export function NotFound({
  text = 'Такой страницы нет. Возможно, ссылка устарела или в ней опечатка.',
}: {
  text?: string;
}) {
  return (
    <Page title="Не нашли">
      <StatePanel icon="search" title="Страница не найдена" text={text}>
        <div className="row-flex">
          <Link className="btn pri" to="/">
            На обзор
          </Link>
          <Link className="btn" to="/tickets">
            К заявкам
          </Link>
        </div>
      </StatePanel>
    </Page>
  );
}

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
