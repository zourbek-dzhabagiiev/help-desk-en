import { useRouteError } from 'react-router-dom';
import { Icon, StatePanel } from '@/shared/ui';

/* A route error (before the shell has rendered): reloading the page is all that’s left */
export function RouteError() {
  const error = useRouteError();
  const text = error instanceof Error ? error.message : 'Try reloading the page.';
  return (
    <StatePanel icon="circle-alert" title="Couldn’t open the page" text={text} alert>
      <button type="button" className="btn pri" onClick={() => location.reload()}>
        <Icon name="refresh-cw" />
        Reload
      </button>
    </StatePanel>
  );
}
