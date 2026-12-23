import { Link } from 'react-router-dom';
import { useSession } from '@/shared/auth';
import { ROLES, type Role } from '@/shared/config';
import { Page, StatePanel } from '@/shared/ui';
import { primaryRole } from '../model/roles';

interface ForbiddenProps {
  /* Roles that can open the section: tells the user which role is needed */
  roles?: readonly Role[];
  title?: string;
  text?: string;
}

export function Forbidden({
  roles,
  title = 'You don’t have access to this section',
  text,
}: ForbiddenProps) {
  const { me } = useSession();
  const need = roles?.map(r => ROLES[r].toLowerCase()).join(', ');
  const fallback = need
    ? `This section is available to these roles: ${need}. Your role: ${ROLES[primaryRole(me)].toLowerCase()}. If you need access for your work, contact the campus administrator.`
    : 'If you need access for your work, contact the campus administrator.';
  return (
    <Page title="Access denied">
      <StatePanel icon="lock" title={title} text={text ?? fallback}>
        <Link className="btn pri" to="/">
          Go to overview
        </Link>
      </StatePanel>
    </Page>
  );
}
