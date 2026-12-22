import { Link } from 'react-router-dom';
import { useSession } from '@/shared/auth';
import { ROLES, type Role } from '@/shared/config';
import { Page, StatePanel } from '@/shared/ui';
import { primaryRole } from '../model/roles';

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
