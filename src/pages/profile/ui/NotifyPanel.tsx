import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '@/shared/ui';
import { can } from '@/entities/user';
import { type Me, useSession } from '@/shared/auth';
import { useNotificationPrefs } from '@/shared/api';
import { NotifyForm } from './NotifyForm';

function PrefsBody() {
  const prefs = useNotificationPrefs();
  if (prefs.data) return <NotifyForm initial={prefs.data} />;
  if (prefs.isError)
    return (
      <div role="alert" className="grid-10">
        <p className="small muted">Couldn’t load settings.</p>
        <div>
          <button type="button" className="btn" onClick={() => void prefs.refetch()}>
            <Icon name="refresh-cw" />
            Retry
          </button>
        </div>
      </div>
    );
  return <p className="small muted">Loading settings…</p>;
}

/* The `#/profile#notify` anchor leads here from the notifications section (“Configure”) */
function useScrollToHash(ref: RefObject<HTMLElement | null>) {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#notify') ref.current?.scrollIntoView();
  }, [hash, ref]);
}

export function NotifyPanel({ me }: { me: Me }) {
  const panelRef = useRef<HTMLElement | null>(null);
  const { logout } = useSession();
  const staff = can.notifications(me);
  useScrollToHash(panelRef);

  return (
    <section
      ref={panelRef}
      className="panel pad grid-14 scroll-mt-90"
      id="notify"
      aria-labelledby="nH"
    >
      <h2 id="nH" className="fs-15">
        {staff ? 'Email notifications' : 'Sign out'}
      </h2>
      {staff ? (
        <PrefsBody />
      ) : (
        <p className="small muted">
          The administrator will keep you posted on your ticket. You can sign out here.
        </p>
      )}
      <hr className="rule" />
      <div className="row-flex">
        <button type="button" className="btn ghost" onClick={() => void logout()}>
          <Icon name="log-out" />
          Sign out
        </button>
      </div>
    </section>
  );
}
