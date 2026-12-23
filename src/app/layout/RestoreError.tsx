import { Icon, StatePanel } from '@/shared/ui';
import { useSession } from '@/shared/auth';

/* The sign-in is saved but couldn’t be checked: offer a retry instead of dropping to the sign-in form */
export function RestoreError() {
  const { notice, retry, logout } = useSession();
  return (
    <StatePanel icon="circle-alert" title="Couldn’t open Campus Desk" text={notice} alert>
      <div className="row-flex">
        <button type="button" className="btn pri" onClick={retry}>
          <Icon name="refresh-cw" />
          Retry
        </button>
        <button type="button" className="btn" onClick={() => void logout()}>
          Sign out
        </button>
      </div>
    </StatePanel>
  );
}
